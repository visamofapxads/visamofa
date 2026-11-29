import { getSupabaseAdmin } from '../config/supabase.js';
import { env } from '../config/env.js';
import { verifyVisaSchema } from '../validators/schemas.js';
import {
  buildSafeVisaFilename,
  hashIp,
  maskPassportNumber,
  normalizeCredential,
} from '../utils/security.js';

async function safeLogVerification(supabase, payload) {
  try {
    await supabase.from('verification_logs').insert(payload);
  } catch (logErr) {
    console.error('[VerificationLog Error]', logErr?.message || logErr);
  }
}

export async function verifyVisa(req, res, next) {
  const startTime = Date.now();
  try {
    const parsed = verifyVisaSchema.parse(req.body);
    const normPassport = normalizeCredential(parsed.passportNumber);
    const normReference = normalizeCredential(parsed.referenceNumber);

    const supabase = getSupabaseAdmin();
    const ipHash = hashIp(req.ip);
    const userAgent = String(req.headers['user-agent'] || '').slice(0, 250);

    // Dual-credential exact match: BOTH passport_number AND reference_number must match
    const { data: record, error: lookupError } = await supabase
      .from('visa_records')
      .select(
        'id, applicant_name, passport_number, reference_number, visa_number, visa_type, nationality, birth_date, passport_issue_date, passport_expiry_date, visa_issue_date, visa_expiry_date, place_of_issue, occupation, employer_name, visa_fees, application_number, applicant_photo_path, status'
      )
      .eq('passport_number', normPassport)
      .eq('reference_number', normReference)
      .maybeSingle();

    if (lookupError) {
      throw lookupError;
    }

    const elapsedMs = () => Date.now() - startTime;

    if (!record) {
      await safeLogVerification(supabase, {
        visa_record_id: null,
        masked_passport: maskPassportNumber(normPassport),
        reference_number: normReference,
        status: 'not_found',
        ip_hash: ipHash,
        user_agent: userAgent,
        response_time_ms: elapsedMs(),
      });

      return res.status(404).json({
        verified: false,
        message: 'No matching visa record was found. Please check your details and try again.',
      });
    }

    if (record.status !== 'Active') {
      await safeLogVerification(supabase, {
        visa_record_id: record.id,
        masked_passport: maskPassportNumber(normPassport),
        reference_number: normReference,
        status: 'inactive',
        ip_hash: ipHash,
        user_agent: userAgent,
        response_time_ms: elapsedMs(),
      });

      return res.status(403).json({
        verified: false,
        status: record.status,
        message: `This visa record is currently ${record.status.toLowerCase()} and cannot be downloaded.`,
      });
    }

    // Retrieve associated original PDF document
    const { data: doc, error: docError } = await supabase
      .from('visa_documents')
      .select('id, storage_bucket, storage_path, original_filename, file_size_bytes')
      .eq('visa_record_id', record.id)
      .maybeSingle();

    if (docError) {
      throw docError;
    }

    if (!doc) {
      await safeLogVerification(supabase, {
        visa_record_id: record.id,
        masked_passport: maskPassportNumber(normPassport),
        reference_number: normReference,
        status: 'no_document',
        ip_hash: ipHash,
        user_agent: userAgent,
        response_time_ms: elapsedMs(),
      });

      return res.json({
        verified: true,
        hasDocument: false,
        referenceNumber: record.reference_number,
        visaType: record.visa_type,
        visaExpiryDate: record.visa_expiry_date,
        status: record.status,
        reportData: record,
        message: 'Visa record verified. You can view/print the verification report below (original PDF not yet attached).',
      });
    }

    const safeFilename = buildSafeVisaFilename(record.applicant_name, record.reference_number);

    const [{ data: signedData, error: signedError }, { data: previewData }] = await Promise.all([
      supabase.storage
        .from(doc.storage_bucket)
        .createSignedUrl(doc.storage_path, env.signedUrlExpirySeconds, {
          download: safeFilename,
        }),
      supabase.storage
        .from(doc.storage_bucket)
        .createSignedUrl(doc.storage_path, env.signedUrlExpirySeconds),
    ]);

    if (signedError || !signedData?.signedUrl) {
      throw signedError || new Error('Failed to generate secure download link.');
    }

    await safeLogVerification(supabase, {
      visa_record_id: record.id,
      masked_passport: maskPassportNumber(normPassport),
      reference_number: normReference,
      status: 'success',
      ip_hash: ipHash,
      user_agent: userAgent,
      response_time_ms: elapsedMs(),
    });

    return res.json({
      verified: true,
      hasDocument: true,
      status: record.status,
      referenceNumber: record.reference_number,
      visaType: record.visa_type,
      visaExpiryDate: record.visa_expiry_date,
      filename: safeFilename,
      downloadUrl: signedData.signedUrl,
      previewUrl: previewData?.signedUrl || signedData.signedUrl,
      expiresInSeconds: env.signedUrlExpirySeconds,
      reportData: record,
      message: 'Visa details have been verified successfully.',
    });
  } catch (err) {
    next(err);
  }
}

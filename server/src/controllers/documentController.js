import { getSupabaseAdmin } from '../config/supabase.js';
import { buildSafeVisaFilename, computeSha256, isValidPdfBuffer } from '../utils/security.js';
import { logAdminAction } from '../services/auditService.js';

const BUCKET = 'original-visa-documents';

/**
 * Upload or replace an original visa PDF for a specific visa_record.
 * Preserves exact original PDF bytes without any modification.
 */
export async function uploadVisaPdf(req, res, next) {
  try {
    const { recordId } = req.params;
    const file = req.file;

    if (!file) {
      return res.status(400).json({ error: 'No PDF file was uploaded.' });
    }

    if (file.mimetype !== 'application/pdf' || !isValidPdfBuffer(file.buffer)) {
      return res.status(400).json({ error: 'Invalid file format. Only authentic PDF documents are allowed.' });
    }

    const supabase = getSupabaseAdmin();

    // Verify visa record exists
    const { data: record, error: recordError } = await supabase
      .from('visa_records')
      .select('id, reference_number, applicant_name')
      .eq('id', recordId)
      .single();

    if (recordError || !record) {
      return res.status(404).json({ error: 'Target visa record not found.' });
    }

    // Check existing document to clean up old storage object on replace
    const { data: existingDoc } = await supabase
      .from('visa_documents')
      .select('id, storage_path')
      .eq('visa_record_id', recordId)
      .maybeSingle();

    const sha256 = computeSha256(file.buffer);
    const sanitizedOriginal = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
    const storagePath = `records/${record.id}/${Date.now()}_${sanitizedOriginal}`;

    // Upload raw untouched PDF buffer
    const { error: uploadError } = await supabase.storage
      .from(BUCKET)
      .upload(storagePath, file.buffer, {
        contentType: 'application/pdf',
        upsert: false,
      });

    if (uploadError) throw uploadError;

    // Upsert metadata in visa_documents
    const { data: docData, error: dbError } = await supabase
      .from('visa_documents')
      .upsert(
        {
          visa_record_id: record.id,
          storage_bucket: BUCKET,
          storage_path: storagePath,
          original_filename: file.originalname,
          mime_type: 'application/pdf',
          file_size_bytes: file.size,
          sha256_hash: sha256,
          uploaded_by: req.profile?.id || null,
        },
        { onConflict: 'visa_record_id' }
      )
      .select()
      .single();

    if (dbError) {
      // Rollback newly uploaded file if DB failed
      await supabase.storage.from(BUCKET).remove([storagePath]);
      throw dbError;
    }

    if (existingDoc?.storage_path && existingDoc.storage_path !== storagePath) {
      await supabase.storage.from(BUCKET).remove([existingDoc.storage_path]);
    }

    await logAdminAction({
      req,
      action: existingDoc ? 'REPLACE_VISA_PDF' : 'UPLOAD_VISA_PDF',
      entityType: 'visa_documents',
      entityId: docData.id,
      metadata: {
        visa_record_id: record.id,
        reference_number: record.reference_number,
        sha256_hash: sha256,
        file_size_bytes: file.size,
      },
    });

    res.status(201).json({
      document: docData,
      message: 'Original PDF uploaded and linked successfully.',
    });
  } catch (err) {
    next(err);
  }
}

/**
 * Generate a short-lived signed URL for admin PDF preview or download.
 */
export async function getAdminPdfUrl(req, res, next) {
  try {
    const { recordId } = req.params;
    const isDownload = req.query.download === '1';
    const supabase = getSupabaseAdmin();

    const { data: record, error: recordErr } = await supabase
      .from('visa_records')
      .select('id, applicant_name, reference_number')
      .eq('id', recordId)
      .single();

    if (recordErr || !record) {
      return res.status(404).json({ error: 'Visa record not found.' });
    }

    const { data: doc, error: docErr } = await supabase
      .from('visa_documents')
      .select('*')
      .eq('visa_record_id', recordId)
      .single();

    if (docErr || !doc) {
      return res.status(404).json({ error: 'No PDF document is attached to this record.' });
    }

    const safeFilename = buildSafeVisaFilename(record.applicant_name, record.reference_number);
    const options = isDownload ? { download: safeFilename } : undefined;

    const { data: signedData, error: signedErr } = await supabase.storage
      .from(doc.storage_bucket)
      .createSignedUrl(doc.storage_path, 300, options);

    if (signedErr || !signedData?.signedUrl) {
      throw signedErr || new Error('Could not generate signed PDF URL.');
    }

    res.json({
      url: signedData.signedUrl,
      filename: safeFilename,
      document: doc,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * Delete the attached PDF from storage and database.
 */
export async function deleteVisaPdf(req, res, next) {
  try {
    const { recordId } = req.params;
    const supabase = getSupabaseAdmin();

    const { data: doc, error: docErr } = await supabase
      .from('visa_documents')
      .select('id, storage_bucket, storage_path')
      .eq('visa_record_id', recordId)
      .single();

    if (docErr || !doc) {
      return res.status(404).json({ error: 'No PDF document found for this record.' });
    }

    await supabase.storage.from(doc.storage_bucket).remove([doc.storage_path]);
    await supabase.from('visa_documents').delete().eq('id', doc.id);

    await logAdminAction({
      req,
      action: 'DELETE_VISA_PDF',
      entityType: 'visa_documents',
      entityId: doc.id,
      metadata: { visa_record_id: recordId },
    });

    res.json({ message: 'Original PDF document removed.' });
  } catch (err) {
    next(err);
  }
}

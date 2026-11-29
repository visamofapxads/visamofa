import { parse as parseCsv } from 'csv-parse/sync';
import * as XLSX from 'xlsx';
import { getSupabaseAdmin } from '../config/supabase.js';
import { visaRecordSchema } from '../validators/schemas.js';
import { computeSha256, isValidPdfBuffer, normalizeCredential } from '../utils/security.js';
import { logAdminAction } from '../services/auditService.js';

const HEADER_MAP = {
  applicant_name: 'applicant_name',
  'applicant name': 'applicant_name',
  name: 'applicant_name',
  passport_number: 'passport_number',
  'passport number': 'passport_number',
  passport: 'passport_number',
  reference_number: 'reference_number',
  'reference number': 'reference_number',
  reference: 'reference_number',
  visa_number: 'visa_number',
  'visa number': 'visa_number',
  visa_type: 'visa_type',
  'visa type': 'visa_type',
  nationality: 'nationality',
  birth_date: 'birth_date',
  'birth date': 'birth_date',
  dob: 'birth_date',
  passport_issue_date: 'passport_issue_date',
  'passport issue date': 'passport_issue_date',
  passport_expiry_date: 'passport_expiry_date',
  'passport expiry date': 'passport_expiry_date',
  visa_issue_date: 'visa_issue_date',
  'visa issue date': 'visa_issue_date',
  visa_expiry_date: 'visa_expiry_date',
  'visa expiry date': 'visa_expiry_date',
  place_of_issue: 'place_of_issue',
  'place of issue': 'place_of_issue',
  occupation: 'occupation',
  employer_name: 'employer_name',
  'employer name': 'employer_name',
  visa_fees: 'visa_fees',
  'visa fees': 'visa_fees',
  application_number: 'application_number',
  'application number': 'application_number',
  status: 'status',
};

function normalizeRowKeys(rawRow) {
  const mapped = {};
  for (const [k, v] of Object.entries(rawRow)) {
    const cleanKey = String(k || '').trim().toLowerCase();
    const targetKey = HEADER_MAP[cleanKey];
    if (targetKey) {
      mapped[targetKey] = v === undefined || v === null ? '' : String(v).trim();
    }
  }
  return mapped;
}

export async function previewBulkImport(req, res, next) {
  try {
    const file = req.file;
    if (!file) {
      return res.status(400).json({ error: 'Please upload a CSV or XLSX file.' });
    }

    const ext = file.originalname.split('.').pop()?.toLowerCase();
    let rawRows = [];

    if (ext === 'csv') {
      rawRows = parseCsv(file.buffer, {
        columns: true,
        skip_empty_lines: true,
        trim: true,
      });
    } else if (ext === 'xlsx' || ext === 'xls') {
      const workbook = XLSX.read(file.buffer, { type: 'buffer', cellDates: true });
      const sheetName = workbook.SheetNames[0];
      rawRows = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], {
        defval: '',
        raw: false,
      });
    } else {
      return res.status(400).json({ error: 'Unsupported file type. Upload a .csv or .xlsx file.' });
    }

    if (!rawRows.length) {
      return res.status(400).json({ error: 'The uploaded spreadsheet contains no rows.' });
    }

    const supabase = getSupabaseAdmin();
    const { data: existingRecords } = await supabase
      .from('visa_records')
      .select('passport_number, reference_number');

    const existingRefs = new Set((existingRecords || []).map((r) => normalizeCredential(r.reference_number)));
    const seenRefsInFile = new Set();
    const seenPassRefInFile = new Set();

    const validRows = [];
    const invalidRows = [];

    rawRows.forEach((raw, idx) => {
      const rowNumber = idx + 2; // 1-indexed + header row
      const normalized = normalizeRowKeys(raw);
      const result = visaRecordSchema.safeParse(normalized);

      if (!result.success) {
        invalidRows.push({
          rowNumber,
          data: normalized,
          errors: result.error.errors.map((e) => `${e.path.join('.')}: ${e.message}`),
        });
        return;
      }

      const validData = result.data;
      const refKey = normalizeCredential(validData.reference_number);
      const passRefKey = `${normalizeCredential(validData.passport_number)}::${refKey}`;

      const rowErrors = [];
      if (existingRefs.has(refKey)) {
        rowErrors.push(`Reference number "${refKey}" already exists in database.`);
      }
      if (seenRefsInFile.has(refKey)) {
        rowErrors.push(`Duplicate reference number "${refKey}" in spreadsheet.`);
      }
      if (seenPassRefInFile.has(passRefKey)) {
        rowErrors.push(`Duplicate passport + reference combination in spreadsheet.`);
      }

      seenRefsInFile.add(refKey);
      seenPassRefInFile.add(passRefKey);

      if (rowErrors.length > 0) {
        invalidRows.push({
          rowNumber,
          data: validData,
          errors: rowErrors,
        });
      } else {
        validRows.push({ rowNumber, data: validData });
      }
    });

    res.json({
      filename: file.originalname,
      fileType: ext === 'csv' ? 'csv' : 'xlsx',
      totalRows: rawRows.length,
      validCount: validRows.length,
      invalidCount: invalidRows.length,
      validRows,
      invalidRows,
    });
  } catch (err) {
    next(err);
  }
}

export async function confirmBulkImport(req, res, next) {
  try {
    const { filename = 'import.csv', fileType = 'csv', rows = [] } = req.body;
    if (!Array.isArray(rows) || rows.length === 0) {
      return res.status(400).json({ error: 'No valid rows provided for import.' });
    }

    const supabase = getSupabaseAdmin();
    let successCount = 0;
    const failedItems = [];
    const batchSize = 50;

    for (let i = 0; i < rows.length; i += batchSize) {
      const batch = rows.slice(i, i + batchSize);
      const validatedBatch = [];

      for (const item of batch) {
        const parsed = visaRecordSchema.safeParse(item);
        if (parsed.success) {
          validatedBatch.push({
            ...parsed.data,
            created_by: req.profile?.id || null,
          });
        } else {
          failedItems.push({
            reference_number: item?.reference_number || 'Unknown',
            reason: parsed.error.errors.map((e) => e.message).join('; '),
          });
        }
      }

      if (validatedBatch.length > 0) {
        const { data, error } = await supabase
          .from('visa_records')
          .insert(validatedBatch)
          .select('id');

        if (error) {
          // Fallback to row-by-row for this batch so one duplicate doesn't fail the whole batch
          for (const row of validatedBatch) {
            const { error: singleErr } = await supabase.from('visa_records').insert(row);
            if (singleErr) {
              failedItems.push({
                reference_number: row.reference_number,
                reason: singleErr.message,
              });
            } else {
              successCount += 1;
            }
          }
        } else {
          successCount += data?.length || validatedBatch.length;
        }
      }
    }

    await supabase.from('import_jobs').insert({
      filename,
      file_type: fileType === 'xlsx' ? 'xlsx' : 'csv',
      total_rows: rows.length,
      valid_rows: successCount,
      failed_rows: failedItems.length,
      status: 'completed',
      error_report: failedItems,
      created_by: req.profile?.id || null,
    });

    await logAdminAction({
      req,
      action: 'BULK_IMPORT_VISA_RECORDS',
      entityType: 'import_jobs',
      metadata: { filename, successCount, failedCount: failedItems.length },
    });

    res.status(201).json({
      successCount,
      failedCount: failedItems.length,
      failedItems,
      message: `Imported ${successCount} record(s). ${failedItems.length} failed.`,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * Bulk attach original PDFs by matching each PDF to a Reference Number.
 * Accepts multipart files[] + JSON field `mappings` (array of { originalName, referenceNumber }).
 */
export async function bulkUploadMatchedPdfs(req, res, next) {
  try {
    const files = req.files || [];
    if (!files.length) {
      return res.status(400).json({ error: 'Please select at least one PDF file.' });
    }

    let mappings = [];
    try {
      mappings = JSON.parse(req.body.mappings || '[]');
    } catch {
      mappings = [];
    }

    const mapByFilename = new Map(
      mappings.map((m) => [m.originalName, normalizeCredential(m.referenceNumber)])
    );

    const supabase = getSupabaseAdmin();
    const results = [];

    for (const file of files) {
      const refFromMap = mapByFilename.get(file.originalname);
      // Fallback: extract reference from filename (e.g. REF-12345.pdf -> REF-12345)
      const refGuess = normalizeCredential(file.originalname.replace(/\.pdf$/i, ''));
      const targetRef = refFromMap || refGuess;

      if (file.mimetype !== 'application/pdf' || !isValidPdfBuffer(file.buffer)) {
        results.push({
          filename: file.originalname,
          referenceNumber: targetRef,
          success: false,
          error: 'Invalid PDF file.',
        });
        continue;
      }

      const { data: record } = await supabase
        .from('visa_records')
        .select('id, reference_number')
        .eq('reference_number', targetRef)
        .maybeSingle();

      if (!record) {
        results.push({
          filename: file.originalname,
          referenceNumber: targetRef,
          success: false,
          error: `No visa record found with reference number "${targetRef}".`,
        });
        continue;
      }

      const sha256 = computeSha256(file.buffer);
      const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
      const storagePath = `records/${record.id}/${Date.now()}_${safeName}`;

      const { error: uploadErr } = await supabase.storage
        .from('original-visa-documents')
        .upload(storagePath, file.buffer, {
          contentType: 'application/pdf',
          upsert: false,
        });

      if (uploadErr) {
        results.push({
          filename: file.originalname,
          referenceNumber: targetRef,
          success: false,
          error: uploadErr.message,
        });
        continue;
      }

      const { error: dbErr } = await supabase.from('visa_documents').upsert(
        {
          visa_record_id: record.id,
          storage_bucket: 'original-visa-documents',
          storage_path: storagePath,
          original_filename: file.originalname,
          mime_type: 'application/pdf',
          file_size_bytes: file.size,
          sha256_hash: sha256,
          uploaded_by: req.profile?.id || null,
        },
        { onConflict: 'visa_record_id' }
      );

      if (dbErr) {
        results.push({
          filename: file.originalname,
          referenceNumber: targetRef,
          success: false,
          error: dbErr.message,
        });
        continue;
      }

      results.push({
        filename: file.originalname,
        referenceNumber: record.reference_number,
        success: true,
      });
    }

    await logAdminAction({
      req,
      action: 'BULK_UPLOAD_PDFS',
      entityType: 'visa_documents',
      metadata: {
        total: files.length,
        succeeded: results.filter((r) => r.success).length,
      },
    });

    res.json({ results });
  } catch (err) {
    next(err);
  }
}

import { getSupabaseAdmin } from '../config/supabase.js';
import { visaRecordSchema, visaStatusUpdateSchema } from '../validators/schemas.js';
import { logAdminAction } from '../services/auditService.js';

export async function listVisaRecords(req, res, next) {
  try {
    const supabase = getSupabaseAdmin();
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 15));
    const search = String(req.query.search || '').trim();
    const status = String(req.query.status || '').trim();
    const nationality = String(req.query.nationality || '').trim();
    const sortBy = ['created_at', 'applicant_name', 'visa_expiry_date', 'status'].includes(req.query.sortBy)
      ? req.query.sortBy
      : 'created_at';
    const sortOrder = req.query.sortOrder === 'asc';

    const from = (page - 1) * limit;
    const to = from + limit - 1;

    let query = supabase
      .from('visa_records')
      .select(
        `*, visa_documents (id, original_filename, file_size_bytes, sha256_hash, created_at)`,
        { count: 'exact' }
      );

    if (search) {
      const escaped = search.replace(/[%_]/g, '\\$&');
      query = query.or(
        `applicant_name.ilike.%${escaped}%,passport_number.ilike.%${escaped}%,reference_number.ilike.%${escaped}%,visa_number.ilike.%${escaped}%`
      );
    }

    if (status && status !== 'All') {
      query = query.eq('status', status);
    }

    if (nationality && nationality !== 'All') {
      query = query.ilike('nationality', nationality);
    }

    query = query.order(sortBy, { ascending: sortOrder }).range(from, to);

    const { data, error, count } = await query;
    if (error) throw error;

    res.json({
      records: data || [],
      pagination: {
        page,
        limit,
        total: count || 0,
        totalPages: Math.ceil((count || 0) / limit) || 1,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getVisaRecord(req, res, next) {
  try {
    const supabase = getSupabaseAdmin();
    const { id } = req.params;

    const { data, error } = await supabase
      .from('visa_records')
      .select(`*, visa_documents (id, original_filename, file_size_bytes, sha256_hash, created_at, updated_at)`)
      .eq('id', id)
      .single();

    if (error || !data) {
      return res.status(404).json({ error: 'Visa record not found.' });
    }

    res.json({ record: data });
  } catch (err) {
    next(err);
  }
}

export async function createVisaRecord(req, res, next) {
  try {
    const payload = visaRecordSchema.parse(req.body);
    const supabase = getSupabaseAdmin();

    // Check duplicate reference number
    const { data: existingRef } = await supabase
      .from('visa_records')
      .select('id')
      .eq('reference_number', payload.reference_number)
      .maybeSingle();

    if (existingRef) {
      return res.status(409).json({
        error: `A visa record with reference number "${payload.reference_number}" already exists.`,
      });
    }

    const { data, error } = await supabase
      .from('visa_records')
      .insert({
        ...payload,
        created_by: req.profile?.id || null,
      })
      .select()
      .single();

    if (error) throw error;

    await logAdminAction({
      req,
      action: 'CREATE_VISA_RECORD',
      entityType: 'visa_records',
      entityId: data.id,
      metadata: { reference_number: data.reference_number },
    });

    res.status(201).json({ record: data, message: 'Visa record created successfully.' });
  } catch (err) {
    next(err);
  }
}

export async function updateVisaRecord(req, res, next) {
  try {
    const { id } = req.params;
    const payload = visaRecordSchema.parse(req.body);
    const supabase = getSupabaseAdmin();

    // Ensure reference number uniqueness excluding current record
    const { data: existingRef } = await supabase
      .from('visa_records')
      .select('id')
      .eq('reference_number', payload.reference_number)
      .neq('id', id)
      .maybeSingle();

    if (existingRef) {
      return res.status(409).json({
        error: `Another record already uses reference number "${payload.reference_number}".`,
      });
    }

    const { data, error } = await supabase
      .from('visa_records')
      .update(payload)
      .eq('id', id)
      .select()
      .single();

    if (error || !data) {
      return res.status(404).json({ error: 'Visa record not found.' });
    }

    await logAdminAction({
      req,
      action: 'UPDATE_VISA_RECORD',
      entityType: 'visa_records',
      entityId: data.id,
      metadata: { reference_number: data.reference_number },
    });

    res.json({ record: data, message: 'Visa record updated successfully.' });
  } catch (err) {
    next(err);
  }
}

export async function updateVisaStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { status } = visaStatusUpdateSchema.parse(req.body);
    const supabase = getSupabaseAdmin();

    const { data, error } = await supabase
      .from('visa_records')
      .update({ status })
      .eq('id', id)
      .select()
      .single();

    if (error || !data) {
      return res.status(404).json({ error: 'Visa record not found.' });
    }

    await logAdminAction({
      req,
      action: 'UPDATE_VISA_STATUS',
      entityType: 'visa_records',
      entityId: data.id,
      metadata: { status },
    });

    res.json({ record: data, message: `Record status updated to ${status}.` });
  } catch (err) {
    next(err);
  }
}

export async function deleteVisaRecord(req, res, next) {
  try {
    const { id } = req.params;
    const supabase = getSupabaseAdmin();

    // Check if an original PDF exists and remove from Storage
    const { data: doc } = await supabase
      .from('visa_documents')
      .select('storage_bucket, storage_path')
      .eq('visa_record_id', id)
      .maybeSingle();

    if (doc) {
      await supabase.storage.from(doc.storage_bucket).remove([doc.storage_path]);
    }

    const { data: deleted, error } = await supabase
      .from('visa_records')
      .delete()
      .eq('id', id)
      .select('id, reference_number')
      .single();

    if (error || !deleted) {
      return res.status(404).json({ error: 'Visa record not found.' });
    }

    await logAdminAction({
      req,
      action: 'DELETE_VISA_RECORD',
      entityType: 'visa_records',
      entityId: id,
      metadata: { reference_number: deleted.reference_number },
    });

    res.json({ message: 'Visa record and associated document deleted.' });
  } catch (err) {
    next(err);
  }
}

import { getSupabaseAdmin } from '../config/supabase.js';

export async function getDashboardStats(req, res, next) {
  try {
    const supabase = getSupabaseAdmin();

    const [recordsRes, logsRes, unreadMsgRes] = await Promise.all([
      supabase.from('visa_records').select('status, nationality, created_at'),
      supabase.from('verification_logs').select('status, created_at').order('created_at', { ascending: false }).limit(500),
      supabase.from('contact_messages').select('id', { count: 'exact', head: true }).eq('status', 'unread'),
    ]);

    const records = recordsRes.data || [];
    const logs = logsRes.data || [];

    const totalRecords = records.length;
    const activeRecords = records.filter((r) => r.status === 'Active').length;
    const expiredRecords = records.filter((r) => r.status === 'Expired').length;
    const suspendedRecords = records.filter((r) => r.status === 'Suspended').length;
    const pendingRecords = records.filter((r) => r.status === 'Pending').length;
    const totalCountries = new Set(records.map((r) => r.nationality?.trim().toUpperCase()).filter(Boolean)).size;

    const totalVerifications = logs.length;
    const successfulVerifications = logs.filter((l) => l.status === 'success').length;
    const failedVerifications = logs.filter((l) => l.status !== 'success').length;

    // Build 14-day verification trend for Recharts
    const trendMap = new Map();
    for (let i = 13; i >= 0; i -= 1) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      trendMap.set(key, { date: key.slice(5), success: 0, failed: 0 });
    }
    for (const log of logs) {
      const key = String(log.created_at || '').slice(0, 10);
      if (trendMap.has(key)) {
        const entry = trendMap.get(key);
        if (log.status === 'success') entry.success += 1;
        else entry.failed += 1;
      }
    }

    res.json({
      overview: {
        totalRecords,
        activeRecords,
        expiredRecords,
        suspendedRecords,
        pendingRecords,
        totalVerifications,
        successfulVerifications,
        failedVerifications,
        totalCountries,
        unreadMessages: unreadMsgRes.count || 0,
      },
      statusBreakdown: [
        { name: 'Active', value: activeRecords, color: '#16A34A' },
        { name: 'Expired', value: expiredRecords, color: '#DC2626' },
        { name: 'Suspended', value: suspendedRecords, color: '#D97706' },
        { name: 'Pending', value: pendingRecords, color: '#2563EB' },
      ],
      verificationTrend: Array.from(trendMap.values()),
    });
  } catch (err) {
    next(err);
  }
}

export async function getVerificationLogs(req, res, next) {
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('verification_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(100);
    if (error) throw error;
    res.json({ logs: data || [] });
  } catch (err) {
    next(err);
  }
}

export async function getAuditLogs(req, res, next) {
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('audit_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(100);
    if (error) throw error;
    res.json({ logs: data || [] });
  } catch (err) {
    next(err);
  }
}

export async function getImportJobs(req, res, next) {
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('import_jobs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50);
    if (error) throw error;
    res.json({ jobs: data || [] });
  } catch (err) {
    next(err);
  }
}

export async function getCurrentProfile(req, res) {
  res.json({ profile: req.profile });
}

export async function listAdminUsers(req, res, next) {
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('profiles')
      .select('id, email, full_name, role, is_active, created_at')
      .order('created_at', { ascending: false });
    if (error) throw error;
    res.json({ users: data || [] });
  } catch (err) {
    next(err);
  }
}

export async function updateAdminUser(req, res, next) {
  try {
    const { role, is_active, full_name } = req.body;
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('profiles')
      .update({ role, is_active, full_name })
      .eq('id', req.params.id)
      .select()
      .single();
    if (error || !data) return res.status(404).json({ error: 'User not found.' });
    res.json({ user: data });
  } catch (err) {
    next(err);
  }
}

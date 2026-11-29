import { getSupabaseAdmin } from '../config/supabase.js';
import { hashIp } from '../utils/security.js';

export async function logAdminAction({ req, action, entityType, entityId = null, metadata = {} }) {
  try {
    const supabase = getSupabaseAdmin();
    await supabase.from('audit_logs').insert({
      actor_id: req.profile?.id || null,
      actor_email: req.profile?.email || null,
      action,
      entity_type: entityType,
      entity_id: entityId ? String(entityId) : null,
      metadata,
      ip_hash: hashIp(req.ip),
    });
  } catch (err) {
    console.error('[AuditLog Error]', err.message);
  }
}

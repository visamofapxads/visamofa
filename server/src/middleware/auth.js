import { getSupabaseAdmin } from '../config/supabase.js';

/**
 * Authenticate admin requests using Supabase JWT Bearer token.
 * Verifies user token and checks active admin/operator role in profiles table.
 */
export async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

    if (!token) {
      return res.status(401).json({ error: 'Authentication required. Missing Bearer token.' });
    }

    const supabase = getSupabaseAdmin();
    const { data: userData, error: userError } = await supabase.auth.getUser(token);

    if (userError || !userData?.user) {
      return res.status(401).json({ error: 'Invalid or expired authentication token.' });
    }

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('id, email, full_name, role, avatar_url, is_active')
      .eq('id', userData.user.id)
      .single();

    if (profileError || !profile || !profile.is_active) {
      return res.status(403).json({ error: 'Account is inactive or lacks administrative access.' });
    }

    if (!['super_admin', 'admin', 'operator'].includes(profile.role)) {
      return res.status(403).json({ error: 'Insufficient permissions.' });
    }

    req.user = userData.user;
    req.profile = profile;
    next();
  } catch (err) {
    next(err);
  }
}

/**
 * Restrict route to specific roles.
 */
export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.profile || !allowedRoles.includes(req.profile.role)) {
      return res.status(403).json({ error: 'You do not have permission to perform this action.' });
    }
    next();
  };
}

import { createClient } from '@supabase/supabase-js';
import { env, isSupabaseConfigured } from './env.js';

let supabaseAdmin = null;
let supabaseAnon = null;

if (isSupabaseConfigured()) {
  supabaseAdmin = createClient(env.supabaseUrl, env.supabaseServiceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  if (env.supabaseAnonKey) {
    supabaseAnon = createClient(env.supabaseUrl, env.supabaseAnonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
  }
}

export function getSupabaseAdmin() {
  if (!supabaseAdmin) {
    const err = new Error('Supabase is not configured. Please set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.');
    err.statusCode = 503;
    throw err;
  }
  return supabaseAdmin;
}

export function getSupabaseAnon() {
  if (!supabaseAnon) {
    const err = new Error('Supabase anon key is not configured.');
    err.statusCode = 503;
    throw err;
  }
  return supabaseAnon;
}

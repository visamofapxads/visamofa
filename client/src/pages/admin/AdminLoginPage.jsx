import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, KeyRound, Loader2, Lock, Mail, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../services/supabaseClient';

export default function AdminLoginPage() {
  const { user, login, sendPasswordReset } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login'); // 'login' | 'forgot'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  if (user) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setSubmitting(true);

    try {
      if (mode === 'login') {
        await login(email, password);
        navigate('/admin/dashboard');
      } else {
        await sendPasswordReset(email);
        setSuccessMsg('Password reset instructions have been sent to your email.');
      }
    } catch (err) {
      setError(err?.message || 'Authentication failed. Please verify your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-navy-50 px-4 py-12">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-navy-100 bg-white shadow-elevated">
        <div className="h-1.5 w-full bg-gradient-to-r from-navy-900 via-brand-blue to-brand-purple" />

        <div className="p-8">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-brand-blue to-brand-purple text-white shadow-sm">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h1 className="font-display text-xl font-bold text-navy-900">
                {mode === 'login' ? 'Administrator Sign In' : 'Reset Password'}
              </h1>
              <p className="text-xs text-navy-500">VeriPass Global Control Panel</p>
            </div>
          </div>

          {!supabase && (
            <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-800">
              Supabase client environment variables (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`)
              are not configured yet.
            </div>
          )}

          {error && (
            <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-800">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-navy-700">
                Admin Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@veripassglobal.com"
                  className="w-full rounded-xl border border-navy-200 py-2.5 pl-10 pr-4 text-sm focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>

            {mode === 'login' && (
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-navy-700">
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-navy-200 py-2.5 pl-10 pr-4 text-sm focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-blue py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-blue-dark disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Please wait...</span>
                </>
              ) : mode === 'login' ? (
                <>
                  <KeyRound className="h-4 w-4" />
                  <span>Sign In to Dashboard</span>
                </>
              ) : (
                <span>Send Reset Link</span>
              )}
            </button>
          </form>

          <div className="mt-6 flex items-center justify-between border-t border-navy-100 pt-4 text-xs">
            <button
              type="button"
              onClick={() => {
                setMode((m) => (m === 'login' ? 'forgot' : 'login'));
                setError('');
                setSuccessMsg('');
              }}
              className="font-medium text-brand-blue hover:underline"
            >
              {mode === 'login' ? 'Forgot password?' : 'Back to sign in'}
            </button>

            <Link to="/" className="text-navy-500 hover:text-navy-900">
              Return to Public Site
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

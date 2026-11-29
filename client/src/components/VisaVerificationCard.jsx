import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  AlertCircle,
  CheckCircle2,
  FileDown,
  FileText,
  Hash,
  KeyRound,
  Loader2,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import api from '../services/api';
import { useSite } from '../context/SiteContext';
import VerificationReportModal from './VerificationReportModal';

const verifySchema = z.object({
  passportNumber: z
    .string()
    .trim()
    .min(4, 'Enter a valid passport number (at least 4 characters).')
    .max(30, 'Passport number is too long.')
    .regex(/^[a-zA-Z0-9-]+$/, 'Use only letters, numbers, and hyphens.'),
  referenceNumber: z
    .string()
    .trim()
    .min(4, 'Enter a valid reference number (at least 4 characters).')
    .max(50, 'Reference number is too long.')
    .regex(/^[a-zA-Z0-9-_/]+$/, 'Reference number contains invalid characters.'),
});

export default function VisaVerificationCard() {
  const { settings } = useSite();
  const [result, setResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [showReport, setShowReport] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(verifySchema),
    defaultValues: {
      passportNumber: '',
      referenceNumber: '',
    },
  });

  const onSubmit = async (values) => {
    setResult(null);
    setErrorMsg('');
    try {
      const { data } = await api.post('/verify', values);
      setResult(data);
    } catch (err) {
      const status = err.response?.status;
      const serverMsg = err.response?.data?.message || err.response?.data?.error;
      if (status === 404) {
        setErrorMsg(
          serverMsg || 'No matching visa record was found. Please check your details and try again.'
        );
      } else if (status === 503) {
        setErrorMsg('Verification service is temporarily unavailable. Please try again shortly.');
      } else {
        setErrorMsg(
          serverMsg || 'No matching visa record was found. Please check your details and try again.'
        );
      }
    }
  };

  return (
    <div className="mx-auto w-full max-w-2xl overflow-hidden rounded-2xl border border-navy-100 bg-white shadow-elevated">
      {/* Top gradient accent rule */}
      <div className="h-1.5 w-full bg-gradient-to-r from-navy-900 via-brand-blue to-brand-purple" />

      <div className="p-6 sm:p-10">
        {/* Card Header */}
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-navy-50 text-brand-purple">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold text-navy-900">
              {settings.verification_section_title || 'Verify Your Visa Document'}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-navy-500">
              {settings.verification_section_subtitle ||
                'Enter both your passport number and reference number to verify record status and securely download your original visa PDF.'}
            </p>
          </div>
        </div>

        {/* Verification Form (Exactly TWO inputs) */}
        <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5" noValidate>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {/* Field 1: Passport Number */}
            <div>
              <label
                htmlFor="passportNumber"
                className="mb-1.5 block text-sm font-semibold text-navy-800"
              >
                Passport Number
              </label>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
                <input
                  id="passportNumber"
                  type="text"
                  autoComplete="off"
                  placeholder="e.g. A12345678"
                  {...register('passportNumber')}
                  className={`w-full rounded-xl border bg-navy-50/40 py-3 pl-10 pr-4 font-mono text-sm uppercase text-navy-900 placeholder:normal-case placeholder:text-navy-400 focus:bg-white focus:outline-none focus:ring-2 ${
                    errors.passportNumber
                      ? 'border-red-400 focus:ring-red-200'
                      : 'border-navy-200 focus:border-brand-blue focus:ring-blue-100'
                  }`}
                />
              </div>
              {errors.passportNumber && (
                <p className="mt-1.5 text-xs font-medium text-red-600">
                  {errors.passportNumber.message}
                </p>
              )}
            </div>

            {/* Field 2: Reference Number */}
            <div>
              <label
                htmlFor="referenceNumber"
                className="mb-1.5 block text-sm font-semibold text-navy-800"
              >
                Reference Number
              </label>
              <div className="relative">
                <Hash className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
                <input
                  id="referenceNumber"
                  type="text"
                  autoComplete="off"
                  placeholder="e.g. VP-2026-90412"
                  {...register('referenceNumber')}
                  className={`w-full rounded-xl border bg-navy-50/40 py-3 pl-10 pr-4 font-mono text-sm uppercase text-navy-900 placeholder:normal-case placeholder:text-navy-400 focus:bg-white focus:outline-none focus:ring-2 ${
                    errors.referenceNumber
                      ? 'border-red-400 focus:ring-red-200'
                      : 'border-navy-200 focus:border-brand-blue focus:ring-blue-100'
                  }`}
                />
              </div>
              {errors.referenceNumber && (
                <p className="mt-1.5 text-xs font-medium text-red-600">
                  {errors.referenceNumber.message}
                </p>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-blue to-brand-purple px-6 py-3.5 text-sm font-semibold text-white shadow-md transition hover:opacity-95 focus:outline-none focus:ring-2 focus:ring-brand-purple focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Verifying Credentials...</span>
              </>
            ) : (
              <>
                <ShieldCheck className="h-4 w-4" />
                <span>Verify Visa</span>
              </>
            )}
          </button>

          <p className="flex items-center justify-center gap-1.5 text-xs text-navy-400">
            <Lock className="h-3.5 w-3.5" />
            <span>Both passport number and reference number are required for verification.</span>
          </p>
        </form>

        {/* Error / Not Found State */}
        {errorMsg && (
          <div
            role="alert"
            className="mt-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
          >
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
            <div>
              <p className="font-semibold">Verification Unsuccessful</p>
              <p className="mt-0.5 text-red-700">{errorMsg}</p>
            </div>
          </div>
        )}

        {/* Verified Success State */}
        {result?.verified && (
          <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50/70 p-5">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600" />
              <div className="flex-1">
                <h3 className="font-display text-base font-bold text-emerald-950">
                  Visa Record Verified
                </h3>
                <p className="mt-1 text-sm text-emerald-800">{result.message}</p>

                <dl className="mt-4 grid grid-cols-1 gap-3 rounded-lg border border-emerald-200/80 bg-white p-3.5 text-xs sm:grid-cols-3">
                  <div>
                    <dt className="text-navy-400">Reference Number</dt>
                    <dd className="mt-0.5 font-mono font-semibold text-navy-900">
                      {result.referenceNumber}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-navy-400">Visa Type</dt>
                    <dd className="mt-0.5 font-semibold text-navy-900">
                      {result.visaType || 'Standard'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-navy-400">Status</dt>
                    <dd className="mt-0.5 font-semibold text-emerald-700">{result.status}</dd>
                  </div>
                </dl>

                <div className="mt-4 flex flex-wrap items-center gap-3">
                  {result.hasDocument && result.downloadUrl && (
                    <a
                      href={result.downloadUrl}
                      download={result.filename}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
                    >
                      <FileDown className="h-4 w-4" />
                      <span>Download Original PDF</span>
                    </a>
                  )}

                  {result.reportData && (
                    <button
                      type="button"
                      onClick={() => setShowReport(true)}
                      className="inline-flex items-center justify-center gap-2 rounded-lg border border-brand-purple bg-white px-4 py-2.5 text-sm font-semibold text-brand-purple shadow-sm transition hover:bg-purple-50"
                    >
                      <FileText className="h-4 w-4" />
                      <span>View / Print Verification Report</span>
                    </button>
                  )}

                  {result.hasDocument && result.downloadUrl && (
                    <span className="text-xs text-emerald-800/80">
                      Link expires in {result.expiresInSeconds || 120} seconds
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {showReport && result?.reportData && (
        <VerificationReportModal
          record={result.reportData}
          onClose={() => setShowReport(false)}
        />
      )}
    </div>
  );
}

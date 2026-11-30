import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Eye,
  FileDown,
  FileText,
  Globe,
  Hash,
  KeyRound,
  Loader2,
  Lock,
  Printer,
  ShieldCheck,
  User,
} from 'lucide-react';
import api from '../services/api';
import { useSite } from '../context/SiteContext';
import VerificationReportModal from './VerificationReportModal';
import PdfPreviewModal from './admin/PdfPreviewModal';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

const SEARCH_TYPE_OPTIONS = [
  { value: 'passport_number', label: 'Passport Number', placeholder: 'e.g. A12345678' },
  { value: 'visa_number', label: 'Visa Number', placeholder: 'e.g. V-884422110' },
  { value: 'visa_document_number', label: 'Visa Document Number', placeholder: 'e.g. DOC-2026-01' },
  { value: 'application_number', label: 'Visa Application Number', placeholder: 'e.g. APP-2026-77412' },
  { value: 'reference_number', label: 'Reference Number', placeholder: 'e.g. VP-2026-10001' },
];

const verifySchema = z.object({
  searchType: z.enum([
    'passport_number',
    'visa_number',
    'visa_document_number',
    'application_number',
    'reference_number',
  ]),
  searchValue: z
    .string()
    .trim()
    .min(4, 'Enter a valid number (at least 4 characters).')
    .max(50, 'Value is too long.')
    .regex(/^[a-zA-Z0-9-_/]+$/, 'Contains invalid characters.'),
  secondaryValue: z
    .string()
    .trim()
    .min(4, 'Enter a valid order / reference number (at least 4 characters).')
    .max(50, 'Value is too long.')
    .regex(/^[a-zA-Z0-9-_/]+$/, 'Contains invalid characters.'),
});

function PdfThumbnailPreview({ url, onOpenFull }) {
  const canvasRef = useRef(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!url) return undefined;
    let cancelled = false;
    const task = pdfjsLib.getDocument(url);
    task.promise
      .then((doc) => doc.getPage(1))
      .then((page) => {
        if (cancelled || !canvasRef.current) return;
        const viewport = page.getViewport({ scale: 0.45 });
        const canvas = canvasRef.current;
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        return page.render({
          canvasContext: canvas.getContext('2d'),
          viewport,
        }).promise;
      })
      .then(() => {
        if (!cancelled) setLoaded(true);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
      task.destroy?.();
    };
  }, [url]);

  return (
    <button
      type="button"
      onClick={onOpenFull}
      className="group relative block overflow-hidden rounded-xl border border-navy-200 bg-navy-50 shadow-sm transition hover:border-brand-blue"
      title="Click to preview full PDF"
    >
      {!loaded && (
        <div className="flex h-44 w-32 items-center justify-center">
          <Loader2 className="h-5 w-5 animate-spin text-brand-blue" />
        </div>
      )}
      <canvas ref={canvasRef} className={loaded ? 'block max-h-48 w-auto' : 'hidden'} />
      <div className="absolute inset-0 flex items-center justify-center bg-navy-950/0 opacity-0 transition group-hover:bg-navy-950/35 group-hover:opacity-100">
        <span className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-navy-900 shadow">
          <Eye className="h-3.5 w-3.5" />
          <span>View</span>
        </span>
      </div>
    </button>
  );
}

export default function VisaVerificationCard() {
  const { settings } = useSite();
  const [result, setResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [showReport, setShowReport] = useState(false);
  const [showFullPdf, setShowFullPdf] = useState(false);

  const {
    register,
    watch,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(verifySchema),
    defaultValues: {
      searchType: 'passport_number',
      searchValue: '',
      secondaryValue: '',
    },
  });

  const selectedSearchType = watch('searchType');
  const activeOption =
    SEARCH_TYPE_OPTIONS.find((opt) => opt.value === selectedSearchType) || SEARCH_TYPE_OPTIONS[0];

  const triggerFileDownload = (url, filename) => {
    if (!url) return;
    const link = document.createElement('a');
    link.href = url;
    link.download = filename || 'Visa_Document.pdf';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const onSubmit = async (values) => {
    setResult(null);
    setErrorMsg('');
    setShowReport(false);
    setShowFullPdf(false);
    try {
      const { data } = await api.post('/verify', values);
      setResult(data);
      if (data?.verified && data?.hasDocument && data?.downloadUrl) {
        triggerFileDownload(data.downloadUrl, data.filename);
      }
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

  const record = result?.reportData;

  return (
    <div className="mx-auto w-full max-w-3xl overflow-hidden rounded-2xl border border-navy-100 bg-white shadow-elevated">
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

        {/* Verification Form (Dropdown Search Type + Order/Reference Number) */}
        <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5" noValidate>
          <div>
            <label
              htmlFor="searchType"
              className="mb-1.5 block text-sm font-semibold text-navy-800"
            >
              Search By
            </label>
            <select
              id="searchType"
              {...register('searchType')}
              className="w-full rounded-xl border border-navy-200 bg-navy-50/40 px-4 py-3 text-sm font-medium text-navy-900 focus:border-brand-blue focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
            >
              {SEARCH_TYPE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="searchValue"
                className="mb-1.5 block text-sm font-semibold text-navy-800"
              >
                {activeOption.label}
              </label>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
                <input
                  id="searchValue"
                  type="text"
                  autoComplete="off"
                  placeholder={activeOption.placeholder}
                  {...register('searchValue')}
                  className={`w-full rounded-xl border bg-navy-50/40 py-3 pl-10 pr-4 font-mono text-sm uppercase text-navy-900 placeholder:normal-case placeholder:text-navy-400 focus:bg-white focus:outline-none focus:ring-2 ${
                    errors.searchValue
                      ? 'border-red-400 focus:ring-red-200'
                      : 'border-navy-200 focus:border-brand-blue focus:ring-blue-100'
                  }`}
                />
              </div>
              {errors.searchValue && (
                <p className="mt-1.5 text-xs font-medium text-red-600">
                  {errors.searchValue.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="secondaryValue"
                className="mb-1.5 block text-sm font-semibold text-navy-800"
              >
                Order / Reference Number
              </label>
              <div className="relative">
                <Hash className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
                <input
                  id="secondaryValue"
                  type="text"
                  autoComplete="off"
                  placeholder="e.g. VP-2026-10001"
                  {...register('secondaryValue')}
                  className={`w-full rounded-xl border bg-navy-50/40 py-3 pl-10 pr-4 font-mono text-sm uppercase text-navy-900 placeholder:normal-case placeholder:text-navy-400 focus:bg-white focus:outline-none focus:ring-2 ${
                    errors.secondaryValue
                      ? 'border-red-400 focus:ring-red-200'
                      : 'border-navy-200 focus:border-brand-blue focus:ring-blue-100'
                  }`}
                />
              </div>
              {errors.secondaryValue && (
                <p className="mt-1.5 text-xs font-medium text-red-600">
                  {errors.secondaryValue.message}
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

        {/* Verification Successful Result Card */}
        {result?.verified && (
          <div className="mt-8 rounded-2xl border border-navy-100 bg-white p-6 shadow-card sm:p-8">
            {/* Centered Green Success Header */}
            <div className="text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h3 className="mt-3 font-display text-xl font-bold text-emerald-700">
                Verification Successful
              </h3>
              <p className="mt-1 text-xs text-navy-500">
                {result.message || 'Passport and visa details have been verified successfully.'}
              </p>
            </div>

            {/* View Or Print Section (Uploaded PDF Preview + Actions) */}
            <div className="mt-7 border-t border-navy-100 pt-6">
              <div className="flex items-center gap-2 text-sm font-semibold text-navy-800">
                <User className="h-4 w-4 text-navy-500" />
                <span>View Or Print Document</span>
              </div>

              <div className="mt-3 flex flex-wrap items-start gap-5">
                {result.hasDocument && result.previewUrl && (
                  <PdfThumbnailPreview
                    url={result.previewUrl}
                    onOpenFull={() => setShowFullPdf(true)}
                  />
                )}

                <div className="flex flex-col gap-2.5">
                  {result.hasDocument && result.downloadUrl ? (
                    <button
                      type="button"
                      onClick={() => triggerFileDownload(result.downloadUrl, result.filename)}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700"
                    >
                      <FileDown className="h-4 w-4" />
                      <span>Download Uploaded PDF</span>
                    </button>
                  ) : (
                    <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-medium text-amber-800">
                      Original PDF has not been uploaded for this record yet.
                    </div>
                  )}

                  {result.hasDocument && result.previewUrl && (
                    <button
                      type="button"
                      onClick={() => setShowFullPdf(true)}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-navy-200 bg-white px-4 py-2 text-xs font-semibold text-navy-700 hover:bg-navy-50"
                    >
                      <Eye className="h-4 w-4" />
                      <span>Preview Full PDF</span>
                    </button>
                  )}

                  {record && (
                    <button
                      type="button"
                      onClick={() => setShowReport(true)}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-brand-purple/30 bg-purple-50/60 px-4 py-2 text-xs font-semibold text-brand-purple hover:bg-purple-100"
                    >
                      <Printer className="h-4 w-4" />
                      <span>Print Verification Summary</span>
                    </button>
                  )}

                  {result.hasDocument && (
                    <span className="text-[11px] text-navy-400">
                      Secure link expires in {result.expiresInSeconds || 120}s
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Personal Information */}
            {record && (
              <div className="mt-7 border-t border-navy-100 pt-6">
                <div className="flex items-center gap-2 text-sm font-semibold text-navy-800">
                  <FileText className="h-4 w-4 text-navy-500" />
                  <span>Personal Information</span>
                </div>

                <dl className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <dt className="text-xs text-navy-400">Full Name</dt>
                    <dd className="mt-0.5 font-display text-sm font-bold uppercase text-navy-900">
                      {record.applicant_name || '—'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-navy-400">Date of Birth</dt>
                    <dd className="mt-0.5 flex items-center gap-1.5 text-sm font-semibold text-navy-900">
                      <Calendar className="h-3.5 w-3.5 text-navy-400" />
                      <span>{record.birth_date || '—'}</span>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-navy-400">Nationality</dt>
                    <dd className="mt-0.5 flex items-center gap-1.5 text-sm font-semibold text-navy-900">
                      <Globe className="h-3.5 w-3.5 text-navy-400" />
                      <span>{record.nationality || '—'}</span>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-navy-400">Occupation / Place of Issue</dt>
                    <dd className="mt-0.5 text-sm font-semibold text-navy-900">
                      {record.occupation || record.place_of_issue || '—'}
                    </dd>
                  </div>
                </dl>
              </div>
            )}

            {/* Passport & Visa Information */}
            {record && (
              <div className="mt-7 border-t border-navy-100 pt-6">
                <div className="flex items-center gap-2 text-sm font-semibold text-navy-800">
                  <FileText className="h-4 w-4 text-navy-500" />
                  <span>Passport &amp; Visa Information</span>
                </div>

                <dl className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
                  <div>
                    <dt className="text-xs text-navy-400">Passport Number</dt>
                    <dd className="mt-0.5 font-mono text-sm font-bold text-navy-900">
                      {record.passport_number || '—'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-navy-400">Reference Number</dt>
                    <dd className="mt-0.5 font-mono text-sm font-bold text-navy-900">
                      {record.reference_number || '—'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-navy-400">Visa Number / Type</dt>
                    <dd className="mt-0.5 text-sm font-semibold text-navy-900">
                      {record.visa_number || record.visa_type || '—'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-navy-400">Expiry Date</dt>
                    <dd className="mt-0.5 flex items-center gap-1.5 text-sm font-semibold text-navy-900">
                      <Calendar className="h-3.5 w-3.5 text-navy-400" />
                      <span>{record.visa_expiry_date || '—'}</span>
                    </dd>
                  </div>
                </dl>
              </div>
            )}
          </div>
        )}
      </div>

      {showReport && record && (
        <VerificationReportModal record={record} onClose={() => setShowReport(false)} />
      )}

      {showFullPdf && result?.previewUrl && (
        <PdfPreviewModal
          url={result.previewUrl}
          filename={result.filename}
          onClose={() => setShowFullPdf(false)}
        />
      )}
    </div>
  );
}

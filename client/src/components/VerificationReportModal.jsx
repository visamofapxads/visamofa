import { Printer, ShieldCheck, User, X } from 'lucide-react';
import { useSite } from '../context/SiteContext';

const BILINGUAL_FIELDS = [
  { key: 'visa_number', en: 'Visa No.', ar: 'رقم التأشيرة' },
  { key: 'visa_issue_date', en: 'Valid From', ar: 'صالحة اعتباراً من' },
  { key: 'visa_expiry_date', en: 'Valid Until', ar: 'صالحة لغاية' },
  { key: 'place_of_issue', en: 'Place of Issue', ar: 'مكان الإصدار' },
  { key: 'visa_type', en: 'Visa Type', ar: 'نوع التأشيرة' },
  { key: 'applicant_name', en: 'Name', ar: 'الاسم' },
  { key: 'nationality', en: 'Nationality', ar: 'الجنسية' },
  { key: 'birth_date', en: 'Birth Date', ar: 'تاريخ الميلاد' },
  { key: 'passport_number', en: 'Passport No.', ar: 'رقم الجواز' },
  { key: 'reference_number', en: 'Ref. No.', ar: 'رقم المستند' },
  { key: 'occupation', en: 'Occupation', ar: 'المهنة' },
  { key: 'employer_name', en: 'Employer Name', ar: 'اسم صاحب العمل' },
  { key: 'visa_fees', en: 'Visa Fees', ar: 'الرسوم' },
  { key: 'application_number', en: 'Application No.', ar: 'رقم الطلب' },
  { key: 'status', en: 'Record Status', ar: 'حالة السجل' },
];

export default function VerificationReportModal({ record, onClose }) {
  const { settings } = useSite();
  if (!record) return null;

  const verifyUrl = `${window.location.origin}/verify`;
  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${encodeURIComponent(
    `${verifyUrl}?ref=${record.reference_number || ''}`
  )}`;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/75 p-4 backdrop-blur-sm print:static print:bg-white print:p-0">
      <div className="flex max-h-[94vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl print:max-h-none print:rounded-none print:shadow-none">
        {/* Modal Toolbar (Hidden when printing) */}
        <div className="flex items-center justify-between border-b border-navy-100 bg-navy-50 px-5 py-3 print:hidden">
          <div>
            <h3 className="font-display text-sm font-bold text-navy-900">
              Company Verification Report — {record.reference_number}
            </h3>
            <p className="text-xs text-navy-500">
              Bilingual English &amp; Arabic summary with your company branding
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 rounded-lg bg-brand-blue px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-blue-dark"
            >
              <Printer className="h-4 w-4" />
              <span>Print / Save as PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-navy-500 hover:bg-navy-100"
              aria-label="Close report"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Printable Report Sheet */}
        <div className="printable-report relative flex-1 overflow-y-auto bg-white p-6 sm:p-10 print:overflow-visible print:p-6">
          {/* Custom Company Watermark */}
          {settings.report_watermark_url && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden opacity-10">
              <img
                src={settings.report_watermark_url}
                alt="Company Watermark"
                className="max-h-[380px] max-w-[380px] object-contain"
              />
            </div>
          )}

          <div className="relative z-10">
            {/* Header Row: Company Logo + Custom Header Graphic + Applicant Photo */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-navy-900 pb-5">
              <div className="flex items-center gap-3">
                {settings.logo_url ? (
                  <img
                    src={settings.logo_url}
                    alt={settings.company_name}
                    className="h-14 w-auto max-w-[180px] object-contain"
                  />
                ) : (
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-navy-900 text-white">
                    <ShieldCheck className="h-6 w-6" />
                  </div>
                )}
                <div>
                  <h2 className="font-display text-lg font-bold text-navy-900">
                    {settings.company_name || 'VeriPass Global'}
                  </h2>
                  <p className="text-xs font-semibold text-brand-purple">
                    Company-Issued Verification Report
                  </p>
                </div>
              </div>

              {settings.report_banner_url && (
                <img
                  src={settings.report_banner_url}
                  alt="Company Header Graphic"
                  className="h-16 w-auto max-w-[240px] object-contain"
                />
              )}

              <div className="flex h-24 w-20 items-center justify-center overflow-hidden rounded-lg border border-navy-200 bg-navy-50">
                {record.applicant_photo_path ? (
                  <img
                    src={record.applicant_photo_path}
                    alt={record.applicant_name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <User className="h-8 w-8 text-navy-300" />
                )}
              </div>
            </div>

            {/* Bilingual Data Table */}
            <div className="mt-6 overflow-hidden rounded-xl border border-navy-200">
              <table className="w-full text-sm">
                <thead className="bg-navy-900 text-xs text-white">
                  <tr>
                    <th className="px-4 py-2.5 text-left font-semibold">Field</th>
                    <th className="px-4 py-2.5 text-center font-semibold">Verified Record Data</th>
                    <th className="px-4 py-2.5 text-right font-semibold" dir="rtl">
                      البيانات
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-navy-100 bg-white/90">
                  {BILINGUAL_FIELDS.map((field) => (
                    <tr key={field.key}>
                      <td className="w-1/3 px-4 py-2.5 text-xs font-semibold text-navy-600">
                        {field.en}
                      </td>
                      <td className="w-1/3 px-4 py-2.5 text-center font-mono text-xs font-bold text-navy-900">
                        {record[field.key] || '—'}
                      </td>
                      <td
                        className="w-1/3 px-4 py-2.5 text-right text-xs font-semibold text-navy-700"
                        dir="rtl"
                      >
                        {field.ar}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Footer with Verification QR Code & Company Disclaimer */}
            <div className="mt-6 flex flex-col items-center justify-between gap-4 border-t border-navy-200 pt-5 sm:flex-row">
              <div className="text-xs text-navy-500">
                <p className="font-semibold text-navy-900">
                  {settings.company_name || 'VeriPass Global'} — Verification Summary
                </p>
                <p className="mt-1">
                  Generated on {new Date().toLocaleDateString()} &bull; Reference:{' '}
                  <span className="font-mono font-semibold text-navy-800">
                    {record.reference_number}
                  </span>
                </p>
                <p className="mt-1 text-[11px] text-navy-400">
                  Notice: This is a company-issued verification report summarizing database
                  records and is not an official government-issued visa document.
                </p>
              </div>

              <div className="flex shrink-0 flex-col items-center">
                <img
                  src={qrImageUrl}
                  alt="Verification Portal QR Code"
                  className="h-24 w-24 rounded-lg border border-navy-200 p-1"
                />
                <span className="mt-1 text-[10px] text-navy-400">Scan to Verify Online</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

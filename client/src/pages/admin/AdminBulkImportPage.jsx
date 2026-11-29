import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  FileUp,
  Loader2,
  Upload,
} from 'lucide-react';
import AdminLayout from '../../layouts/AdminLayout';
import api from '../../services/api';

export default function AdminBulkImportPage() {
  const [activeTab, setActiveTab] = useState('spreadsheet'); // 'spreadsheet' | 'pdfs'

  // Spreadsheet import state
  const [sheetFile, setSheetFile] = useState(null);
  const [previewData, setPreviewData] = useState(null);
  const [parsing, setParsing] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState(null);
  const [error, setError] = useState('');
  const [jobs, setJobs] = useState([]);

  // Bulk PDF attachment state
  const [pdfMappings, setPdfMappings] = useState([]); // [{ file, referenceNumber }]
  const [uploadingPdfs, setUploadingPdfs] = useState(false);
  const [pdfResults, setPdfResults] = useState([]);

  const loadJobs = () => {
    api
      .get('/admin/import-jobs')
      .then((res) => setJobs(res.data.jobs || []))
      .catch(() => {});
  };

  useEffect(() => {
    loadJobs();
  }, []);

  const handlePreviewSpreadsheet = async (e) => {
    e.preventDefault();
    if (!sheetFile) return;
    setParsing(true);
    setError('');
    setImportResult(null);
    try {
      const fd = new FormData();
      fd.append('file', sheetFile);
      const { data } = await api.post('/admin/bulk-import/preview', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setPreviewData(data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to parse spreadsheet.');
    } finally {
      setParsing(false);
    }
  };

  const handleConfirmImport = async () => {
    if (!previewData?.validRows?.length) return;
    setImporting(true);
    setError('');
    try {
      const { data } = await api.post('/admin/bulk-import/confirm', {
        filename: previewData.filename,
        fileType: previewData.fileType,
        rows: previewData.validRows.map((r) => r.data),
      });
      setImportResult(data);
      setPreviewData(null);
      setSheetFile(null);
      loadJobs();
    } catch (err) {
      setError(err.response?.data?.error || 'Bulk import failed.');
    } finally {
      setImporting(false);
    }
  };

  const downloadErrorReport = () => {
    if (!previewData?.invalidRows?.length) return;
    const csvLines = ['Row,Applicant Name,Passport Number,Reference Number,Errors'];
    previewData.invalidRows.forEach((row) => {
      const d = row.data || {};
      const errs = (row.errors || []).join(' | ').replace(/"/g, '""');
      csvLines.push(
        `${row.rowNumber},"${d.applicant_name || ''}","${d.passport_number || ''}","${d.reference_number || ''}","${errs}"`
      );
    });
    const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'bulk-import-errors.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSelectPdfs = (e) => {
    const files = Array.from(e.target.files || []);
    setPdfMappings(
      files.map((file) => ({
        file,
        referenceNumber: file.name.replace(/\.pdf$/i, '').toUpperCase(),
      }))
    );
    setPdfResults([]);
  };

  const handleBulkPdfUpload = async () => {
    if (!pdfMappings.length) return;
    setUploadingPdfs(true);
    setError('');
    try {
      const fd = new FormData();
      const mappings = pdfMappings.map((m) => ({
        originalName: m.file.name,
        referenceNumber: m.referenceNumber,
      }));
      fd.append('mappings', JSON.stringify(mappings));
      pdfMappings.forEach((m) => fd.append('files', m.file));

      const { data } = await api.post('/admin/bulk-import/pdfs', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setPdfResults(data.results || []);
    } catch (err) {
      setError(err.response?.data?.error || 'Bulk PDF upload failed.');
    } finally {
      setUploadingPdfs(false);
    }
  };

  return (
    <AdminLayout title="Bulk Import & PDF Attachment">
      <div className="mb-6 flex gap-2 border-b border-navy-200 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('spreadsheet')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold ${
            activeTab === 'spreadsheet'
              ? 'bg-brand-blue text-white'
              : 'bg-white text-navy-600 hover:bg-navy-100'
          }`}
        >
          <FileSpreadsheet className="h-4 w-4" />
          <span>CSV / XLSX Record Import</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('pdfs')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold ${
            activeTab === 'pdfs'
              ? 'bg-brand-purple text-white'
              : 'bg-white text-navy-600 hover:bg-navy-100'
          }`}
        >
          <FileUp className="h-4 w-4" />
          <span>Bulk Original PDF Mapping</span>
        </button>
      </div>

      {error && (
        <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {activeTab === 'spreadsheet' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-navy-100 bg-white p-6 shadow-sm">
            <h2 className="font-display text-base font-bold text-navy-900">
              1. Upload CSV or Excel (.xlsx) File
            </h2>
            <p className="mt-1 text-xs text-navy-500">
              Required columns: <code>applicant_name</code>, <code>passport_number</code>,{' '}
              <code>reference_number</code>, <code>nationality</code>. Optional: visa_number,
              visa_type, visa_issue_date, visa_expiry_date, status.
            </p>

            <form onSubmit={handlePreviewSpreadsheet} className="mt-4 flex flex-wrap items-center gap-4">
              <input
                type="file"
                accept=".csv,.xlsx,.xls"
                onChange={(e) => setSheetFile(e.target.files?.[0] || null)}
                className="rounded-xl border border-navy-200 px-3 py-2 text-sm"
              />
              <button
                type="submit"
                disabled={!sheetFile || parsing}
                className="inline-flex items-center gap-2 rounded-xl bg-brand-blue px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
              >
                {parsing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                <span>Validate & Preview</span>
              </button>
            </form>
          </div>

          {importResult && (
            <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-900">
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              <span>{importResult.message}</span>
            </div>
          )}

          {previewData && (
            <div className="rounded-2xl border border-navy-100 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="font-display text-base font-bold text-navy-900">
                    Validation Preview ({previewData.totalRows} rows)
                  </h3>
                  <p className="text-xs text-navy-500">
                    Valid: <strong className="text-emerald-600">{previewData.validCount}</strong> &bull;
                    Invalid / Duplicate:{' '}
                    <strong className="text-red-600">{previewData.invalidCount}</strong>
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  {previewData.invalidCount > 0 && (
                    <button
                      type="button"
                      onClick={downloadErrorReport}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-700"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Download Error Report</span>
                    </button>
                  )}
                  {previewData.validCount > 0 && (
                    <button
                      type="button"
                      onClick={handleConfirmImport}
                      disabled={importing}
                      className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
                    >
                      {importing && <Loader2 className="h-4 w-4 animate-spin" />}
                      <span>Confirm Import ({previewData.validCount} Records)</span>
                    </button>
                  )}
                </div>
              </div>

              {previewData.invalidRows.length > 0 && (
                <div className="mt-5">
                  <h4 className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase text-red-600">
                    <AlertTriangle className="h-4 w-4" />
                    <span>Invalid Rows</span>
                  </h4>
                  <div className="max-h-60 overflow-auto rounded-xl border border-red-100">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-red-50 text-red-800">
                        <tr>
                          <th className="px-3 py-2">Row</th>
                          <th className="px-3 py-2">Reference</th>
                          <th className="px-3 py-2">Errors</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-red-100">
                        {previewData.invalidRows.map((r) => (
                          <tr key={r.rowNumber}>
                            <td className="px-3 py-2 font-mono">{r.rowNumber}</td>
                            <td className="px-3 py-2 font-mono">{r.data?.reference_number || '—'}</td>
                            <td className="px-3 py-2 text-red-700">{r.errors.join('; ')}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Import History */}
          {jobs.length > 0 && (
            <div className="rounded-2xl border border-navy-100 bg-white p-6 shadow-sm">
              <h3 className="font-display text-base font-bold text-navy-900">Recent Import Jobs</h3>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-navy-100 text-navy-500">
                    <tr>
                      <th className="py-2">File</th>
                      <th className="py-2">Type</th>
                      <th className="py-2">Imported</th>
                      <th className="py-2">Failed</th>
                      <th className="py-2">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-navy-50">
                    {jobs.map((job) => (
                      <tr key={job.id}>
                        <td className="py-2 font-medium text-navy-900">{job.filename}</td>
                        <td className="py-2 uppercase">{job.file_type}</td>
                        <td className="py-2 text-emerald-600 font-semibold">{job.valid_rows}</td>
                        <td className="py-2 text-red-600">{job.failed_rows}</td>
                        <td className="py-2 text-navy-400">
                          {new Date(job.created_at).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'pdfs' && (
        <div className="rounded-2xl border border-navy-100 bg-white p-6 shadow-sm">
          <h2 className="font-display text-base font-bold text-navy-900">
            Attach Original PDFs by Reference Number
          </h2>
          <p className="mt-1 text-xs text-navy-500">
            Select up to 50 original PDF documents. By default, the filename (without .pdf) is used
            as the Reference Number, and you can adjust any mapping before uploading.
          </p>

          <div className="mt-4">
            <input
              type="file"
              accept="application/pdf"
              multiple
              onChange={handleSelectPdfs}
              className="rounded-xl border border-navy-200 px-3 py-2 text-sm"
            />
          </div>

          {pdfMappings.length > 0 && (
            <div className="mt-6 space-y-3">
              {pdfMappings.map((item, idx) => (
                <div
                  key={item.file.name + idx}
                  className="flex flex-col gap-2 rounded-xl border border-navy-100 bg-navy-50/40 p-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <span className="text-xs font-medium text-navy-800">{item.file.name}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-navy-400">Reference No:</span>
                    <input
                      type="text"
                      value={item.referenceNumber}
                      onChange={(e) => {
                        const val = e.target.value.toUpperCase();
                        setPdfMappings((prev) =>
                          prev.map((m, i) => (i === idx ? { ...m, referenceNumber: val } : m))
                        );
                      }}
                      className="rounded-lg border border-navy-200 bg-white px-2.5 py-1 font-mono text-xs"
                    />
                  </div>
                </div>
              ))}

              <button
                type="button"
                onClick={handleBulkPdfUpload}
                disabled={uploadingPdfs}
                className="inline-flex items-center gap-2 rounded-xl bg-brand-purple px-5 py-2.5 text-sm font-semibold text-white"
              >
                {uploadingPdfs && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>Upload & Link {pdfMappings.length} PDF(s)</span>
              </button>
            </div>
          )}

          {pdfResults.length > 0 && (
            <div className="mt-6 space-y-2">
              {pdfResults.map((res, idx) => (
                <div
                  key={idx}
                  className={`flex items-center justify-between rounded-xl border px-4 py-2.5 text-xs ${
                    res.success
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                      : 'border-red-200 bg-red-50 text-red-700'
                  }`}
                >
                  <span>
                    <strong>{res.filename}</strong> &rarr; {res.referenceNumber}
                  </span>
                  <span>{res.success ? 'Linked' : res.error}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </AdminLayout>
  );
}

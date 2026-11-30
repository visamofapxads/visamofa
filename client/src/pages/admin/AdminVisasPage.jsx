import { useCallback, useEffect, useState } from 'react';
import {
  Download,
  Edit3,
  Eye,
  FileCheck2,
  FileText,
  Loader2,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import AdminLayout from '../../layouts/AdminLayout';
import PdfPreviewModal from '../../components/admin/PdfPreviewModal';
import VerificationReportModal from '../../components/VerificationReportModal';
import api from '../../services/api';

const EMPTY_FORM = {
  applicant_name: '',
  passport_number: '',
  reference_number: '',
  visa_number: '',
  visa_type: 'Single Entry',
  nationality: '',
  birth_date: '',
  passport_issue_date: '',
  passport_expiry_date: '',
  visa_issue_date: '',
  visa_expiry_date: '',
  place_of_issue: '',
  occupation: '',
  employer_name: '',
  visa_fees: '',
  application_number: '',
  order_number: '',
  visa_document_number: '',
  status: 'Active',
};

const STATUS_BADGES = {
  Active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Expired: 'bg-red-50 text-red-700 border-red-200',
  Suspended: 'bg-amber-50 text-amber-700 border-amber-200',
  Pending: 'bg-blue-50 text-blue-700 border-blue-200',
};

export default function AdminVisasPage() {
  const [records, setRecords] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Modals
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [pdfFile, setPdfFile] = useState(null);
  const [saving, setSaving] = useState(false);

  const [viewingRecord, setViewingRecord] = useState(null);
  const [reportRecord, setReportRecord] = useState(null);
  const [deletingRecord, setDeletingRecord] = useState(null);
  const [pdfPreview, setPdfPreview] = useState(null); // { url, filename }

  const fetchRecords = useCallback(async (page = 1) => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/admin/visas', {
        params: { page, limit: 12, search, status: statusFilter },
      });
      setRecords(data.records || []);
      setPagination(data.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load visa records.');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(() => fetchRecords(1), 250);
    return () => clearTimeout(timer);
  }, [fetchRecords]);

  const openCreateModal = () => {
    setEditingId(null);
    setFormData(EMPTY_FORM);
    setPdfFile(null);
    setFormOpen(true);
  };

  const openEditModal = (rec) => {
    setEditingId(rec.id);
    setFormData({
      applicant_name: rec.applicant_name || '',
      passport_number: rec.passport_number || '',
      reference_number: rec.reference_number || '',
      visa_number: rec.visa_number || '',
      visa_type: rec.visa_type || 'Single Entry',
      nationality: rec.nationality || '',
      birth_date: rec.birth_date || '',
      passport_issue_date: rec.passport_issue_date || '',
      passport_expiry_date: rec.passport_expiry_date || '',
      visa_issue_date: rec.visa_issue_date || '',
      visa_expiry_date: rec.visa_expiry_date || '',
      place_of_issue: rec.place_of_issue || '',
      occupation: rec.occupation || '',
      employer_name: rec.employer_name || '',
      visa_fees: rec.visa_fees || '',
      application_number: rec.application_number || '',
      order_number: rec.order_number || '',
      visa_document_number: rec.visa_document_number || '',
      status: rec.status || 'Active',
    });
    setPdfFile(null);
    setFormOpen(true);
  };

  const handleSaveRecord = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      let savedId = editingId;
      if (editingId) {
        await api.put(`/admin/visas/${editingId}`, formData);
      } else {
        const { data } = await api.post('/admin/visas', formData);
        savedId = data.record.id;
      }

      if (pdfFile && savedId) {
        const fd = new FormData();
        fd.append('file', pdfFile);
        await api.post(`/admin/visas/${savedId}/pdf`, fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }

      setFormOpen(false);
      fetchRecords(pagination.page);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save visa record.');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickStatusChange = async (id, status) => {
    try {
      await api.patch(`/admin/visas/${id}/status`, { status });
      fetchRecords(pagination.page);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update status.');
    }
  };

  const handleDeleteRecord = async () => {
    if (!deletingRecord) return;
    try {
      await api.delete(`/admin/visas/${deletingRecord.id}`);
      setDeletingRecord(null);
      fetchRecords(pagination.page);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to delete record.');
    }
  };

  const handleOpenPdf = async (recordId, download = false) => {
    try {
      const { data } = await api.get(`/admin/visas/${recordId}/pdf`, {
        params: download ? { download: 1 } : {},
      });
      if (download) {
        window.open(data.url, '_blank', 'noopener,noreferrer');
      } else {
        setPdfPreview({ url: data.url, filename: data.filename });
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Could not retrieve PDF document.');
    }
  };

  const handleDeletePdf = async (recordId) => {
    try {
      await api.delete(`/admin/visas/${recordId}/pdf`);
      fetchRecords(pagination.page);
    } catch (err) {
      setError(err.response?.data?.error || 'Could not delete PDF document.');
    }
  };

  return (
    <AdminLayout title="Visa Records Management">
      {error && (
        <div className="mb-4 flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{error}</span>
          <button type="button" onClick={() => setError('')}>
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Toolbar */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-navy-100 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="relative min-w-[240px] flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, passport, reference..."
              className="w-full rounded-xl border border-navy-200 py-2 pl-9 pr-3 text-sm focus:border-brand-blue focus:outline-none"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-navy-200 px-3 py-2 text-sm text-navy-700 focus:border-brand-blue focus:outline-none"
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Expired">Expired</option>
            <option value="Suspended">Suspended</option>
            <option value="Pending">Pending</option>
          </select>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-blue px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-blue-dark"
        >
          <Plus className="h-4 w-4" />
          <span>Add Visa Record</span>
        </button>
      </div>

      {/* Data Table */}
      <div className="mt-5 overflow-hidden rounded-2xl border border-navy-100 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-navy-100 bg-navy-50/70 text-xs font-semibold text-navy-600">
              <tr>
                <th className="px-4 py-3.5">Applicant</th>
                <th className="px-4 py-3.5">Passport No.</th>
                <th className="px-4 py-3.5">Reference No.</th>
                <th className="px-4 py-3.5">Nationality</th>
                <th className="px-4 py-3.5">Visa Expiry</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Original PDF</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-100">
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-navy-400">
                    <Loader2 className="mx-auto h-6 w-6 animate-spin text-brand-blue" />
                  </td>
                </tr>
              ) : records.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-sm text-navy-400">
                    No visa records match your criteria.
                  </td>
                </tr>
              ) : (
                records.map((rec) => {
                  const hasPdf = Boolean(rec.visa_documents?.id || rec.visa_documents?.[0]?.id);
                  return (
                    <tr key={rec.id} className="hover:bg-navy-50/40">
                      <td className="px-4 py-3 font-medium text-navy-900">
                        <div>{rec.applicant_name}</div>
                        {rec.visa_number && (
                          <div className="text-xs text-navy-400">Visa: {rec.visa_number}</div>
                        )}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-navy-700">
                        {rec.passport_number}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-brand-blue">
                        {rec.reference_number}
                      </td>
                      <td className="px-4 py-3 text-navy-600">{rec.nationality}</td>
                      <td className="px-4 py-3 text-xs text-navy-600">
                        {rec.visa_expiry_date || '—'}
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={rec.status}
                          onChange={(e) => handleQuickStatusChange(rec.id, e.target.value)}
                          className={`rounded-lg border px-2 py-1 text-xs font-semibold ${
                            STATUS_BADGES[rec.status] || 'border-navy-200 bg-navy-50'
                          }`}
                        >
                          <option value="Active">Active</option>
                          <option value="Expired">Expired</option>
                          <option value="Suspended">Suspended</option>
                          <option value="Pending">Pending</option>
                        </select>
                      </td>
                      <td className="px-4 py-3">
                        {hasPdf ? (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleOpenPdf(rec.id, false)}
                              className="inline-flex items-center gap-1 rounded-lg bg-purple-50 px-2.5 py-1 text-xs font-semibold text-brand-purple hover:bg-purple-100"
                            >
                              <FileText className="h-3.5 w-3.5" />
                              <span>Preview</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeletePdf(rec.id)}
                              title="Remove PDF"
                              className="rounded p-1 text-navy-400 hover:text-red-600"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => openEditModal(rec)}
                            className="inline-flex items-center gap-1 rounded-lg border border-dashed border-navy-300 px-2.5 py-1 text-xs text-navy-500 hover:border-brand-blue hover:text-brand-blue"
                          >
                            <Upload className="h-3 w-3" />
                            <span>Attach PDF</span>
                          </button>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setReportRecord(rec)}
                            title="Company Verification Report (Print/PDF)"
                            className="rounded-lg p-1.5 text-brand-purple hover:bg-purple-50"
                          >
                            <FileCheck2 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setViewingRecord(rec)}
                            title="View details"
                            className="rounded-lg p-1.5 text-navy-500 hover:bg-navy-100"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(rec)}
                            title="Edit record"
                            className="rounded-lg p-1.5 text-navy-500 hover:bg-navy-100"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          {hasPdf && (
                            <button
                              type="button"
                              onClick={() => handleOpenPdf(rec.id, true)}
                              title="Download Original PDF"
                              className="rounded-lg p-1.5 text-emerald-600 hover:bg-emerald-50"
                            >
                              <Download className="h-4 w-4" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setDeletingRecord(rec)}
                            title="Delete record"
                            className="rounded-lg p-1.5 text-red-500 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between border-t border-navy-100 px-4 py-3 text-xs text-navy-500">
          <span>
            Showing page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={pagination.page <= 1}
              onClick={() => fetchRecords(pagination.page - 1)}
              className="rounded-lg border border-navy-200 px-3 py-1.5 font-medium disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => fetchRecords(pagination.page + 1)}
              className="rounded-lg border border-navy-200 px-3 py-1.5 font-medium disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-sm">
          <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-navy-100 pb-4">
              <h2 className="font-display text-lg font-bold text-navy-900">
                {editingId ? 'Edit Visa Record' : 'Add New Visa Record'}
              </h2>
              <button type="button" onClick={() => setFormOpen(false)}>
                <X className="h-5 w-5 text-navy-400" />
              </button>
            </div>

            <form onSubmit={handleSaveRecord} className="mt-5 space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {[
                  { name: 'applicant_name', label: 'Applicant Name *', required: true },
                  { name: 'passport_number', label: 'Passport Number *', required: true },
                  { name: 'reference_number', label: 'Reference Number *', required: true },
                  { name: 'visa_number', label: 'Visa Number' },
                  { name: 'visa_type', label: 'Visa Type' },
                  { name: 'nationality', label: 'Nationality *', required: true },
                  { name: 'birth_date', label: 'Birth Date', type: 'date' },
                  { name: 'passport_issue_date', label: 'Passport Issue Date', type: 'date' },
                  { name: 'passport_expiry_date', label: 'Passport Expiry Date', type: 'date' },
                  { name: 'visa_issue_date', label: 'Visa Issue Date', type: 'date' },
                  { name: 'visa_expiry_date', label: 'Visa Expiry Date', type: 'date' },
                  { name: 'place_of_issue', label: 'Place of Issue' },
                  { name: 'occupation', label: 'Occupation' },
                  { name: 'employer_name', label: 'Employer Name' },
                  { name: 'visa_fees', label: 'Visa Fees' },
                  { name: 'application_number', label: 'Application Number' },
                  { name: 'order_number', label: 'Order Number' },
                  { name: 'visa_document_number', label: 'Visa Document Number' },
                ].map((field) => (
                  <div key={field.name}>
                    <label className="mb-1 block text-xs font-semibold text-navy-700">
                      {field.label}
                    </label>
                    <input
                      type={field.type || 'text'}
                      required={field.required}
                      value={formData[field.name] || ''}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, [field.name]: e.target.value }))
                      }
                      className="w-full rounded-xl border border-navy-200 px-3 py-2 text-sm focus:border-brand-blue focus:outline-none"
                    />
                  </div>
                ))}

                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy-700">
                    Record Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, status: e.target.value }))
                    }
                    className="w-full rounded-xl border border-navy-200 px-3 py-2 text-sm focus:border-brand-blue focus:outline-none"
                  >
                    <option value="Active">Active</option>
                    <option value="Expired">Expired</option>
                    <option value="Suspended">Suspended</option>
                    <option value="Pending">Pending</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy-700">
                    Original Visa PDF (Untouched)
                  </label>
                  <input
                    type="file"
                    accept="application/pdf"
                    onChange={(e) => setPdfFile(e.target.files?.[0] || null)}
                    className="w-full rounded-xl border border-navy-200 px-3 py-1.5 text-xs"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-navy-100 pt-4">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="rounded-xl border border-navy-200 px-4 py-2 text-sm font-medium text-navy-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-brand-blue px-5 py-2 text-sm font-semibold text-white hover:bg-brand-blue-dark disabled:opacity-60"
                >
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>{editingId ? 'Save Changes' : 'Create Record'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Details Modal */}
      {viewingRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-navy-100 pb-4">
              <h2 className="font-display text-lg font-bold text-navy-900">
                Record Details — {viewingRecord.applicant_name}
              </h2>
              <button type="button" onClick={() => setViewingRecord(null)}>
                <X className="h-5 w-5 text-navy-400" />
              </button>
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-3 text-xs sm:grid-cols-3">
              {Object.entries(viewingRecord)
                .filter(([k]) => !['visa_documents', 'created_by'].includes(k))
                .map(([key, val]) => (
                  <div key={key} className="rounded-lg bg-navy-50/60 p-2.5">
                    <dt className="font-semibold uppercase text-navy-400">
                      {key.replace(/_/g, ' ')}
                    </dt>
                    <dd className="mt-0.5 break-all font-medium text-navy-900">
                      {val ? String(val) : '—'}
                    </dd>
                  </div>
                ))}
            </dl>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="font-display text-lg font-bold text-navy-900">Confirm Deletion</h3>
            <p className="mt-2 text-sm text-navy-600">
              Are you sure you want to permanently delete the visa record for{' '}
              <strong>{deletingRecord.applicant_name}</strong> ({deletingRecord.reference_number})?
              Any attached PDF document will also be removed.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeletingRecord(null)}
                className="rounded-xl border border-navy-200 px-4 py-2 text-sm font-medium"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteRecord}
                className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
              >
                Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PDF.js Preview Modal */}
      {pdfPreview && (
        <PdfPreviewModal
          url={pdfPreview.url}
          filename={pdfPreview.filename}
          onClose={() => setPdfPreview(null)}
        />
      )}

      {/* Company-Issued Verification Report Modal */}
      {reportRecord && (
        <VerificationReportModal
          record={reportRecord}
          onClose={() => setReportRecord(null)}
        />
      )}
    </AdminLayout>
  );
}

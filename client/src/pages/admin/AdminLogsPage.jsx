import { useEffect, useState } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import api from '../../services/api';

export default function AdminLogsPage() {
  const [tab, setTab] = useState('verifications');
  const [verLogs, setVerLogs] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [users, setUsers] = useState([]);

  useEffect(() => {
    api.get('/admin/logs/verifications').then((r) => setVerLogs(r.data.logs || [])).catch(() => {});
    api.get('/admin/logs/audit').then((r) => setAuditLogs(r.data.logs || [])).catch(() => {});
    api.get('/admin/users').then((r) => setUsers(r.data.users || [])).catch(() => {});
  }, []);

  return (
    <AdminLayout title="Security, Logs & Admin Users">
      <div className="mb-5 flex gap-2 border-b border-navy-200 pb-3">
        {[
          { id: 'verifications', label: 'Verification Logs' },
          { id: 'audit', label: 'Admin Audit Logs' },
          { id: 'users', label: 'Admin Users' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold sm:text-sm ${
              tab === t.id ? 'bg-brand-blue text-white' : 'bg-white text-navy-600'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'verifications' && (
        <div className="overflow-x-auto rounded-2xl border border-navy-100 bg-white p-4 shadow-sm">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-navy-100 text-navy-500">
              <tr>
                <th className="py-2.5">Timestamp</th>
                <th className="py-2.5">Masked Passport</th>
                <th className="py-2.5">Reference</th>
                <th className="py-2.5">Status</th>
                <th className="py-2.5">Latency</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-50">
              {verLogs.map((l) => (
                <tr key={l.id}>
                  <td className="py-2 text-navy-400">{new Date(l.created_at).toLocaleString()}</td>
                  <td className="py-2 font-mono">{l.masked_passport}</td>
                  <td className="py-2 font-mono">{l.reference_number}</td>
                  <td className="py-2 font-semibold">{l.status}</td>
                  <td className="py-2">{l.response_time_ms} ms</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'audit' && (
        <div className="overflow-x-auto rounded-2xl border border-navy-100 bg-white p-4 shadow-sm">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-navy-100 text-navy-500">
              <tr>
                <th className="py-2.5">Timestamp</th>
                <th className="py-2.5">Actor</th>
                <th className="py-2.5">Action</th>
                <th className="py-2.5">Entity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-50">
              {auditLogs.map((l) => (
                <tr key={l.id}>
                  <td className="py-2 text-navy-400">{new Date(l.created_at).toLocaleString()}</td>
                  <td className="py-2">{l.actor_email || 'System'}</td>
                  <td className="py-2 font-mono font-semibold">{l.action}</td>
                  <td className="py-2">{l.entity_type}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'users' && (
        <div className="overflow-x-auto rounded-2xl border border-navy-100 bg-white p-4 shadow-sm">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-navy-100 text-navy-500">
              <tr>
                <th className="py-2.5">Name</th>
                <th className="py-2.5">Email</th>
                <th className="py-2.5">Role</th>
                <th className="py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-50">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="py-2 font-semibold text-navy-900">{u.full_name}</td>
                  <td className="py-2">{u.email}</td>
                  <td className="py-2 uppercase">{u.role}</td>
                  <td className="py-2">{u.is_active ? 'Active' : 'Disabled'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminLayout>
  );
}

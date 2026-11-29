import { useEffect, useState } from 'react';
import { Loader2, Mail, Trash2 } from 'lucide-react';
import AdminLayout from '../../layouts/AdminLayout';
import api from '../../services/api';

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api
      .get('/admin/contact-messages')
      .then((res) => setMessages(res.data.messages || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (id, status) => {
    await api.patch(`/admin/contact-messages/${id}`, { status });
    load();
  };

  const deleteMsg = async (id) => {
    await api.delete(`/admin/contact-messages/${id}`);
    load();
  };

  return (
    <AdminLayout title="Contact Messages">
      <div className="rounded-2xl border border-navy-100 bg-white shadow-sm">
        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-brand-blue" />
          </div>
        ) : messages.length === 0 ? (
          <div className="py-12 text-center text-sm text-navy-400">
            <Mail className="mx-auto mb-2 h-8 w-8 text-navy-300" />
            No contact messages received yet.
          </div>
        ) : (
          <div className="divide-y divide-navy-100">
            {messages.map((msg) => (
              <div key={msg.id} className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-sm font-bold text-navy-900">
                      {msg.subject}
                    </h3>
                    <p className="text-xs text-navy-500">
                      {msg.full_name} &bull; {msg.email}{' '}
                      {msg.phone ? `• ${msg.phone}` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={msg.status}
                      onChange={(e) => updateStatus(msg.id, e.target.value)}
                      className="rounded-lg border border-navy-200 px-2.5 py-1 text-xs font-medium"
                    >
                      <option value="unread">Unread</option>
                      <option value="read">Read</option>
                      <option value="replied">Replied</option>
                      <option value="archived">Archived</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => deleteMsg(msg.id)}
                      className="rounded-lg p-1.5 text-red-500 hover:bg-red-50"
                      title="Delete message"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <p className="mt-3 whitespace-pre-line text-sm text-navy-700">{msg.message}</p>
                <p className="mt-2 text-[11px] text-navy-400">
                  Received {new Date(msg.created_at).toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

import { useEffect, useState } from 'react';
import { CheckCircle2, Save } from 'lucide-react';
import AdminLayout from '../../layouts/AdminLayout';
import api from '../../services/api';

export default function AdminSeoPage() {
  const [items, setItems] = useState([]);
  const [selectedSlug, setSelectedSlug] = useState('global');
  const [savedMsg, setSavedMsg] = useState('');

  useEffect(() => {
    api.get('/admin/seo').then((res) => {
      const list = res.data.items || [];
      setItems(list);
    });
  }, []);

  const current = items.find((i) => i.page_slug === selectedSlug) || {
    page_slug: selectedSlug,
    meta_title: '',
    meta_description: '',
    meta_keywords: '',
    canonical_url: '',
    google_site_verification: '',
    google_analytics_id: '',
    google_tag_manager_id: '',
    robots_index: true,
    robots_follow: true,
  };

  const updateField = (field, value) => {
    setItems((prev) => {
      const exists = prev.some((i) => i.page_slug === selectedSlug);
      if (exists) {
        return prev.map((i) => (i.page_slug === selectedSlug ? { ...i, [field]: value } : i));
      }
      return [...prev, { ...current, [field]: value }];
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    await api.put('/admin/seo', current);
    setSavedMsg(`SEO settings saved for "${selectedSlug}".`);
    setTimeout(() => setSavedMsg(''), 3000);
  };

  const slugs = ['global', 'home', 'verify', 'how-it-works', 'statistics', 'reviews', 'contact', 'privacy-policy', 'terms'];

  return (
    <AdminLayout title="SEO & Search Integrations">
      {savedMsg && (
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <CheckCircle2 className="h-4 w-4" />
          <span>{savedMsg}</span>
        </div>
      )}

      <div className="rounded-2xl border border-navy-100 bg-white p-6 shadow-sm">
        <div className="mb-6 flex flex-wrap gap-2">
          {slugs.map((slug) => (
            <button
              key={slug}
              type="button"
              onClick={() => setSelectedSlug(slug)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                selectedSlug === slug
                  ? 'bg-brand-blue text-white'
                  : 'bg-navy-50 text-navy-600 hover:bg-navy-100'
              }`}
            >
              {slug}
            </button>
          ))}
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-navy-700">Meta Title</label>
              <input
                type="text"
                value={current.meta_title || ''}
                onChange={(e) => updateField('meta_title', e.target.value)}
                className="w-full rounded-xl border border-navy-200 px-3 py-2 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-navy-700">
                Meta Description
              </label>
              <textarea
                rows={2}
                value={current.meta_description || ''}
                onChange={(e) => updateField('meta_description', e.target.value)}
                className="w-full rounded-xl border border-navy-200 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-700">Keywords</label>
              <input
                type="text"
                value={current.meta_keywords || ''}
                onChange={(e) => updateField('meta_keywords', e.target.value)}
                className="w-full rounded-xl border border-navy-200 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-700">Canonical URL</label>
              <input
                type="text"
                value={current.canonical_url || ''}
                onChange={(e) => updateField('canonical_url', e.target.value)}
                className="w-full rounded-xl border border-navy-200 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-700">
                Google Search Console Verification
              </label>
              <input
                type="text"
                value={current.google_site_verification || ''}
                onChange={(e) => updateField('google_site_verification', e.target.value)}
                className="w-full rounded-xl border border-navy-200 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-700">
                Google Analytics ID (G-XXXX)
              </label>
              <input
                type="text"
                value={current.google_analytics_id || ''}
                onChange={(e) => updateField('google_analytics_id', e.target.value)}
                className="w-full rounded-xl border border-navy-200 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-brand-blue px-5 py-2.5 text-sm font-semibold text-white"
          >
            <Save className="h-4 w-4" />
            <span>Save SEO Settings</span>
          </button>
        </form>
      </div>
    </AdminLayout>
  );
}

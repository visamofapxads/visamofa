import { useEffect, useState } from 'react';
import { CheckCircle2, Loader2, Plus, Save, Trash2 } from 'lucide-react';
import AdminLayout from '../../layouts/AdminLayout';
import api from '../../services/api';
import { useSite } from '../../context/SiteContext';

export default function AdminCmsPage() {
  const { refreshSiteData } = useSite();
  const [tab, setTab] = useState('general');
  const [settings, setSettings] = useState({});
  const [slides, setSlides] = useState([]);
  const [steps, setSteps] = useState([]);
  const [stats, setStats] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [socials, setSocials] = useState([]);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const loadAll = async () => {
    const [siteRes, slidesRes, stepsRes, statsRes, revRes, socRes] = await Promise.all([
      api.get('/site'),
      api.get('/admin/slides'),
      api.get('/admin/steps'),
      api.get('/admin/statistics'),
      api.get('/admin/testimonials'),
      api.get('/admin/social-links'),
    ]);
    setSettings(siteRes.data.settings || {});
    setSlides(slidesRes.data.items || []);
    setSteps(stepsRes.data.items || []);
    setStats(statsRes.data.items || []);
    setReviews(revRes.data.items || []);
    setSocials(socRes.data.items || []);
  };

  useEffect(() => {
    loadAll().catch(() => {});
  }, []);

  const saveSettings = async (e) => {
    e?.preventDefault();
    setSaving(true);
    try {
      await api.put('/admin/settings', settings);
      await refreshSiteData();
      showToast('Website settings saved.');
    } finally {
      setSaving(false);
    }
  };

  const uploadImage = async (file, bucket = 'company-assets') => {
    const fd = new FormData();
    fd.append('file', file);
    fd.append('bucket', bucket);
    const { data } = await api.post('/admin/assets/upload', fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.url;
  };

  const saveCollectionItem = async (endpoint, item) => {
    if (item.id) {
      await api.put(`/admin/${endpoint}/${item.id}`, item);
    } else {
      await api.post(`/admin/${endpoint}`, item);
    }
    await loadAll();
    await refreshSiteData();
    showToast('Saved changes.');
  };

  const deleteCollectionItem = async (endpoint, id) => {
    await api.delete(`/admin/${endpoint}/${id}`);
    await loadAll();
    await refreshSiteData();
    showToast('Item deleted.');
  };

  const tabs = [
    { id: 'general', label: 'General & Announcement' },
    { id: 'slides', label: 'Hero Slides' },
    { id: 'promos', label: 'Promotional Images' },
    { id: 'steps', label: 'How It Works' },
    { id: 'stats', label: 'Statistics' },
    { id: 'reviews', label: 'Reviews' },
    { id: 'footer', label: 'Footer & Socials' },
  ];

  return (
    <AdminLayout title="Website Settings & Content">
      {toast && (
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <CheckCircle2 className="h-4 w-4" />
          <span>{toast}</span>
        </div>
      )}

      <div className="mb-6 flex flex-wrap gap-2 border-b border-navy-200 pb-3">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold sm:text-sm ${
              tab === t.id ? 'bg-brand-blue text-white' : 'bg-white text-navy-600 hover:bg-navy-100'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* GENERAL & ANNOUNCEMENT */}
      {tab === 'general' && (
        <form onSubmit={saveSettings} className="space-y-6 rounded-2xl border border-navy-100 bg-white p-6 shadow-sm">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-700">Company Name</label>
              <input
                type="text"
                value={settings.company_name || ''}
                onChange={(e) => setSettings({ ...settings, company_name: e.target.value })}
                className="w-full rounded-xl border border-navy-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-700">Company Logo Upload</label>
              <input
                type="file"
                accept="image/*"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const url = await uploadImage(file, 'company-assets');
                    setSettings((s) => ({ ...s, logo_url: url }));
                  }
                }}
                className="w-full rounded-xl border border-navy-200 px-3 py-1.5 text-xs"
              />
              {settings.logo_url && (
                <div className="mt-2 flex items-center gap-2">
                  <img src={settings.logo_url} alt="Logo" className="h-8 rounded border p-0.5" />
                  <button
                    type="button"
                    onClick={() => setSettings((s) => ({ ...s, logo_url: null }))}
                    className="text-xs text-red-600 hover:underline"
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-700">
                Website Favicon Upload (PNG/SVG/ICO)
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const url = await uploadImage(file, 'company-assets');
                    setSettings((s) => ({ ...s, favicon_url: url }));
                  }
                }}
                className="w-full rounded-xl border border-navy-200 px-3 py-1.5 text-xs"
              />
              {settings.favicon_url && (
                <div className="mt-2 flex items-center gap-2">
                  <img src={settings.favicon_url} alt="Favicon" className="h-7 w-7 rounded border p-0.5" />
                  <button
                    type="button"
                    onClick={() => setSettings((s) => ({ ...s, favicon_url: null }))}
                    className="text-xs text-red-600 hover:underline"
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-700">
                Report Watermark Image (PNG/SVG)
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const url = await uploadImage(file, 'company-assets');
                    setSettings((s) => ({ ...s, report_watermark_url: url }));
                  }
                }}
                className="w-full rounded-xl border border-navy-200 px-3 py-1.5 text-xs"
              />
              {settings.report_watermark_url && (
                <div className="mt-2 flex items-center gap-2">
                  <img src={settings.report_watermark_url} alt="Watermark" className="h-8 rounded border p-0.5" />
                  <button
                    type="button"
                    onClick={() => setSettings((s) => ({ ...s, report_watermark_url: null }))}
                    className="text-xs text-red-600 hover:underline"
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-700">
                Report Header / Brand Graphic (Optional)
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const url = await uploadImage(file, 'company-assets');
                    setSettings((s) => ({ ...s, report_banner_url: url }));
                  }
                }}
                className="w-full rounded-xl border border-navy-200 px-3 py-1.5 text-xs"
              />
              {settings.report_banner_url && (
                <div className="mt-2 flex items-center gap-2">
                  <img src={settings.report_banner_url} alt="Header Graphic" className="h-8 rounded border p-0.5" />
                  <button
                    type="button"
                    onClick={() => setSettings((s) => ({ ...s, report_banner_url: null }))}
                    className="text-xs text-red-600 hover:underline"
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-700">Contact Email</label>
              <input
                type="email"
                value={settings.contact_email || ''}
                onChange={(e) => setSettings({ ...settings, contact_email: e.target.value })}
                className="w-full rounded-xl border border-navy-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy-700">Contact Phone</label>
              <input
                type="text"
                value={settings.contact_phone || ''}
                onChange={(e) => setSettings({ ...settings, contact_phone: e.target.value })}
                className="w-full rounded-xl border border-navy-200 px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-navy-700">Office Address</label>
              <input
                type="text"
                value={settings.office_address || ''}
                onChange={(e) => setSettings({ ...settings, office_address: e.target.value })}
                className="w-full rounded-xl border border-navy-200 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="border-t border-navy-100 pt-5">
            <h3 className="font-display text-sm font-bold text-navy-900">Top Announcement Bar</h3>
            <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="flex items-center gap-2 text-sm font-medium text-navy-700 sm:col-span-2">
                <input
                  type="checkbox"
                  checked={Boolean(settings.announcement_enabled)}
                  onChange={(e) =>
                    setSettings({ ...settings, announcement_enabled: e.target.checked })
                  }
                />
                <span>Enable Announcement Bar</span>
              </label>
              <input
                type="text"
                placeholder="Announcement text"
                value={settings.announcement_text || ''}
                onChange={(e) => setSettings({ ...settings, announcement_text: e.target.value })}
                className="rounded-xl border border-navy-200 px-3 py-2 text-sm sm:col-span-2"
              />
              <input
                type="text"
                placeholder="Optional link (e.g. /verify)"
                value={settings.announcement_link || ''}
                onChange={(e) => setSettings({ ...settings, announcement_link: e.target.value })}
                className="rounded-xl border border-navy-200 px-3 py-2 text-sm"
              />
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 text-xs">
                  <span>Bg:</span>
                  <input
                    type="color"
                    value={settings.announcement_bg_color || '#0B1B3D'}
                    onChange={(e) =>
                      setSettings({ ...settings, announcement_bg_color: e.target.value })
                    }
                  />
                </label>
                <label className="flex items-center gap-2 text-xs">
                  <span>Text:</span>
                  <input
                    type="color"
                    value={settings.announcement_text_color || '#FFFFFF'}
                    onChange={(e) =>
                      setSettings({ ...settings, announcement_text_color: e.target.value })
                    }
                  />
                </label>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-blue px-5 py-2.5 text-sm font-semibold text-white"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            <span>Save General Settings</span>
          </button>
        </form>
      )}

      {/* HERO SLIDES */}
      {tab === 'slides' && (
        <div className="space-y-4">
          <button
            type="button"
            onClick={() =>
              setSlides([
                ...slides,
                {
                  title: 'New Slide Title',
                  description: 'Slide description text',
                  image_url:
                    'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=1600&q=80',
                  cta_text: 'Verify Visa Now',
                  cta_link: '/verify',
                  display_order: slides.length + 1,
                  is_active: true,
                },
              ])
            }
            className="inline-flex items-center gap-2 rounded-xl bg-brand-blue px-4 py-2 text-sm font-semibold text-white"
          >
            <Plus className="h-4 w-4" />
            <span>Add Slide</span>
          </button>

          {slides.map((slide, idx) => (
            <div key={slide.id || idx} className="rounded-2xl border border-navy-100 bg-white p-5 shadow-sm">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <input
                  type="text"
                  value={slide.title}
                  onChange={(e) =>
                    setSlides(slides.map((s, i) => (i === idx ? { ...s, title: e.target.value } : s)))
                  }
                  placeholder="Slide Title"
                  className="rounded-xl border border-navy-200 px-3 py-2 text-sm font-semibold"
                />
                <input
                  type="file"
                  accept="image/*"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const url = await uploadImage(file, 'homepage-slides');
                      setSlides(slides.map((s, i) => (i === idx ? { ...s, image_url: url } : s)));
                    }
                  }}
                  className="rounded-xl border border-navy-200 px-3 py-1.5 text-xs"
                />
                <textarea
                  value={slide.description}
                  onChange={(e) =>
                    setSlides(
                      slides.map((s, i) => (i === idx ? { ...s, description: e.target.value } : s))
                    )
                  }
                  rows={2}
                  className="rounded-xl border border-navy-200 px-3 py-2 text-sm sm:col-span-2"
                />
                <input
                  type="text"
                  value={slide.cta_text}
                  onChange={(e) =>
                    setSlides(slides.map((s, i) => (i === idx ? { ...s, cta_text: e.target.value } : s)))
                  }
                  placeholder="CTA Button Text"
                  className="rounded-xl border border-navy-200 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={slide.cta_link}
                  onChange={(e) =>
                    setSlides(slides.map((s, i) => (i === idx ? { ...s, cta_link: e.target.value } : s)))
                  }
                  placeholder="CTA Link"
                  className="rounded-xl border border-navy-200 px-3 py-2 text-sm"
                />
              </div>
              <div className="mt-4 flex items-center justify-between">
                <label className="flex items-center gap-2 text-xs font-medium">
                  <input
                    type="checkbox"
                    checked={slide.is_active}
                    onChange={(e) =>
                      setSlides(
                        slides.map((s, i) => (i === idx ? { ...s, is_active: e.target.checked } : s))
                      )
                    }
                  />
                  <span>Active</span>
                </label>
                <div className="flex gap-2">
                  {slide.id && (
                    <button
                      type="button"
                      onClick={() => deleteCollectionItem('slides', slide.id)}
                      className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => saveCollectionItem('slides', slide)}
                    className="rounded-xl bg-navy-900 px-4 py-2 text-xs font-semibold text-white"
                  >
                    Save Slide
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* PROMOTIONAL IMAGES */}
      {tab === 'promos' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-navy-500">
              Upload promotional images displayed below the hero &amp; verification section on the homepage.
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const list = Array.isArray(settings.promo_banners) ? settings.promo_banners : [];
                  setSettings({
                    ...settings,
                    promo_banners: [
                      ...list,
                      { id: String(Date.now()), title: '', image_url: '', link: '', is_active: true },
                    ],
                  });
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-navy-900 px-4 py-2 text-xs font-semibold text-white"
              >
                <Plus className="h-4 w-4" />
                <span>Add Promotional Image</span>
              </button>
              <button
                type="button"
                onClick={saveSettings}
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-xl bg-brand-blue px-4 py-2 text-xs font-semibold text-white"
              >
                <Save className="h-4 w-4" />
                <span>Save All Promos</span>
              </button>
            </div>
          </div>

          {(Array.isArray(settings.promo_banners) ? settings.promo_banners : []).map((promo, idx) => (
            <div key={promo.id || idx} className="rounded-2xl border border-navy-100 bg-white p-5 shadow-sm">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <input
                  type="text"
                  value={promo.title || ''}
                  onChange={(e) => {
                    const updated = settings.promo_banners.map((p, i) =>
                      i === idx ? { ...p, title: e.target.value } : p
                    );
                    setSettings({ ...settings, promo_banners: updated });
                  }}
                  placeholder="Optional Banner Title"
                  className="rounded-xl border border-navy-200 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={promo.link || ''}
                  onChange={(e) => {
                    const updated = settings.promo_banners.map((p, i) =>
                      i === idx ? { ...p, link: e.target.value } : p
                    );
                    setSettings({ ...settings, promo_banners: updated });
                  }}
                  placeholder="Optional Click Link (e.g. /contact or https://...)"
                  className="rounded-xl border border-navy-200 px-3 py-2 text-sm"
                />
                <div className="sm:col-span-2">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const url = await uploadImage(file, 'company-assets');
                        const updated = settings.promo_banners.map((p, i) =>
                          i === idx ? { ...p, image_url: url } : p
                        );
                        setSettings({ ...settings, promo_banners: updated });
                      }
                    }}
                    className="w-full rounded-xl border border-navy-200 px-3 py-1.5 text-xs"
                  />
                  {promo.image_url && (
                    <img
                      src={promo.image_url}
                      alt={promo.title || 'Promo'}
                      className="mt-2 h-24 rounded-lg border object-cover"
                    />
                  )}
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between">
                <label className="flex items-center gap-2 text-xs font-medium">
                  <input
                    type="checkbox"
                    checked={promo.is_active !== false}
                    onChange={(e) => {
                      const updated = settings.promo_banners.map((p, i) =>
                        i === idx ? { ...p, is_active: e.target.checked } : p
                      );
                      setSettings({ ...settings, promo_banners: updated });
                    }}
                  />
                  <span>Active</span>
                </label>
                <button
                  type="button"
                  onClick={() => {
                    const updated = settings.promo_banners.filter((_, i) => i !== idx);
                    setSettings({ ...settings, promo_banners: updated });
                  }}
                  className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* HOW IT WORKS STEPS */}
      {tab === 'steps' && (
        <div className="space-y-4">
          {steps.map((step, idx) => (
            <div key={step.id || idx} className="rounded-2xl border border-navy-100 bg-white p-5 shadow-sm">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <input
                  type="text"
                  value={step.title}
                  onChange={(e) =>
                    setSteps(steps.map((s, i) => (i === idx ? { ...s, title: e.target.value } : s)))
                  }
                  className="rounded-xl border border-navy-200 px-3 py-2 text-sm font-semibold"
                />
                <input
                  type="text"
                  value={step.icon_name}
                  onChange={(e) =>
                    setSteps(steps.map((s, i) => (i === idx ? { ...s, icon_name: e.target.value } : s)))
                  }
                  placeholder="Lucide Icon Name"
                  className="rounded-xl border border-navy-200 px-3 py-2 text-sm"
                />
                <label className="flex items-center gap-2 text-xs font-medium">
                  <input
                    type="checkbox"
                    checked={step.is_visible}
                    onChange={(e) =>
                      setSteps(
                        steps.map((s, i) => (i === idx ? { ...s, is_visible: e.target.checked } : s))
                      )
                    }
                  />
                  <span>Visible</span>
                </label>
                <textarea
                  value={step.description}
                  onChange={(e) =>
                    setSteps(
                      steps.map((s, i) => (i === idx ? { ...s, description: e.target.value } : s))
                    )
                  }
                  rows={2}
                  className="rounded-xl border border-navy-200 px-3 py-2 text-sm sm:col-span-3"
                />
              </div>
              <div className="mt-3 flex justify-end">
                <button
                  type="button"
                  onClick={() => saveCollectionItem('steps', step)}
                  className="rounded-xl bg-navy-900 px-4 py-2 text-xs font-semibold text-white"
                >
                  Save Step
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* STATISTICS */}
      {tab === 'stats' && (
        <div className="space-y-4">
          {stats.map((stat, idx) => (
            <div key={stat.id || idx} className="rounded-2xl border border-navy-100 bg-white p-5 shadow-sm">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                <input
                  type="text"
                  value={stat.label}
                  onChange={(e) =>
                    setStats(stats.map((s, i) => (i === idx ? { ...s, label: e.target.value } : s)))
                  }
                  className="rounded-xl border border-navy-200 px-3 py-2 text-sm font-semibold sm:col-span-2"
                />
                <input
                  type="number"
                  step="any"
                  value={stat.value_numeric}
                  onChange={(e) =>
                    setStats(
                      stats.map((s, i) => (i === idx ? { ...s, value_numeric: e.target.value } : s))
                    )
                  }
                  className="rounded-xl border border-navy-200 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={stat.value_suffix}
                  onChange={(e) =>
                    setStats(
                      stats.map((s, i) => (i === idx ? { ...s, value_suffix: e.target.value } : s))
                    )
                  }
                  placeholder="Suffix (+, %, ms)"
                  className="rounded-xl border border-navy-200 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={stat.description}
                  onChange={(e) =>
                    setStats(
                      stats.map((s, i) => (i === idx ? { ...s, description: e.target.value } : s))
                    )
                  }
                  className="rounded-xl border border-navy-200 px-3 py-2 text-sm sm:col-span-3"
                />
                <label className="flex items-center gap-2 text-xs font-medium">
                  <input
                    type="checkbox"
                    checked={stat.is_enabled}
                    onChange={(e) =>
                      setStats(
                        stats.map((s, i) => (i === idx ? { ...s, is_enabled: e.target.checked } : s))
                      )
                    }
                  />
                  <span>Enabled</span>
                </label>
              </div>
              <div className="mt-3 flex justify-end">
                <button
                  type="button"
                  onClick={() => saveCollectionItem('statistics', stat)}
                  className="rounded-xl bg-navy-900 px-4 py-2 text-xs font-semibold text-white"
                >
                  Save Statistic
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* REVIEWS */}
      {tab === 'reviews' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-navy-100 bg-white p-4">
            <div className="flex items-center gap-4 text-xs">
              <label className="flex items-center gap-2">
                <span>Scroll Speed (sec):</span>
                <input
                  type="number"
                  value={settings.reviews_scroll_speed || 35}
                  onChange={(e) =>
                    setSettings({ ...settings, reviews_scroll_speed: Number(e.target.value) })
                  }
                  className="w-20 rounded-lg border border-navy-200 px-2 py-1"
                />
              </label>
              <label className="flex items-center gap-2">
                <span>Direction:</span>
                <select
                  value={settings.reviews_scroll_direction || 'left'}
                  onChange={(e) =>
                    setSettings({ ...settings, reviews_scroll_direction: e.target.value })
                  }
                  className="rounded-lg border border-navy-200 px-2 py-1"
                >
                  <option value="left">Left</option>
                  <option value="right">Right</option>
                </select>
              </label>
              <button
                type="button"
                onClick={saveSettings}
                className="rounded-lg bg-brand-blue px-3 py-1.5 font-semibold text-white"
              >
                Save Scroll Config
              </button>
            </div>

            <button
              type="button"
              onClick={() =>
                setReviews([
                  ...reviews,
                  {
                    customer_name: 'New Client',
                    customer_country: 'United Kingdom',
                    review_text: 'Excellent verification experience.',
                    rating: 5,
                    display_order: reviews.length + 1,
                    is_published: true,
                  },
                ])
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-navy-900 px-4 py-2 text-xs font-semibold text-white"
            >
              <Plus className="h-4 w-4" />
              <span>Add Review</span>
            </button>
          </div>

          {reviews.map((rev, idx) => (
            <div key={rev.id || idx} className="rounded-2xl border border-navy-100 bg-white p-5 shadow-sm">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <input
                  type="text"
                  value={rev.customer_name}
                  onChange={(e) =>
                    setReviews(
                      reviews.map((r, i) => (i === idx ? { ...r, customer_name: e.target.value } : r))
                    )
                  }
                  placeholder="Customer Name"
                  className="rounded-xl border border-navy-200 px-3 py-2 text-sm font-semibold"
                />
                <input
                  type="text"
                  value={rev.customer_country}
                  onChange={(e) =>
                    setReviews(
                      reviews.map((r, i) =>
                        i === idx ? { ...r, customer_country: e.target.value } : r
                      )
                    )
                  }
                  placeholder="Country"
                  className="rounded-xl border border-navy-200 px-3 py-2 text-sm"
                />
                <select
                  value={rev.rating}
                  onChange={(e) =>
                    setReviews(
                      reviews.map((r, i) => (i === idx ? { ...r, rating: Number(e.target.value) } : r))
                    )
                  }
                  className="rounded-xl border border-navy-200 px-3 py-2 text-sm"
                >
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>
                      {n} Stars
                    </option>
                  ))}
                </select>
                <textarea
                  value={rev.review_text}
                  onChange={(e) =>
                    setReviews(
                      reviews.map((r, i) => (i === idx ? { ...r, review_text: e.target.value } : r))
                    )
                  }
                  rows={2}
                  className="rounded-xl border border-navy-200 px-3 py-2 text-sm sm:col-span-3"
                />
              </div>
              <div className="mt-3 flex items-center justify-between">
                <label className="flex items-center gap-2 text-xs font-medium">
                  <input
                    type="checkbox"
                    checked={rev.is_published}
                    onChange={(e) =>
                      setReviews(
                        reviews.map((r, i) =>
                          i === idx ? { ...r, is_published: e.target.checked } : r
                        )
                      )
                    }
                  />
                  <span>Published</span>
                </label>
                <div className="flex gap-2">
                  {rev.id && (
                    <button
                      type="button"
                      onClick={() => deleteCollectionItem('testimonials', rev.id)}
                      className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => saveCollectionItem('testimonials', rev)}
                    className="rounded-xl bg-navy-900 px-4 py-2 text-xs font-semibold text-white"
                  >
                    Save Review
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* FOOTER & SOCIALS */}
      {tab === 'footer' && (
        <div className="space-y-6">
          <form onSubmit={saveSettings} className="space-y-4 rounded-2xl border border-navy-100 bg-white p-6 shadow-sm">
            <h3 className="font-display text-base font-bold text-navy-900">Footer Configuration</h3>
            <textarea
              rows={2}
              value={settings.footer_description || ''}
              onChange={(e) => setSettings({ ...settings, footer_description: e.target.value })}
              placeholder="Footer description"
              className="w-full rounded-xl border border-navy-200 px-3 py-2 text-sm"
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <input
                type="text"
                value={settings.footer_copyright_text || ''}
                onChange={(e) => setSettings({ ...settings, footer_copyright_text: e.target.value })}
                placeholder="Copyright text"
                className="rounded-xl border border-navy-200 px-3 py-2 text-sm"
              />
              <div className="flex items-center gap-4 text-xs">
                <label className="flex items-center gap-2">
                  <span>Footer Bg:</span>
                  <input
                    type="color"
                    value={settings.footer_bg_color || '#08132B'}
                    onChange={(e) => setSettings({ ...settings, footer_bg_color: e.target.value })}
                  />
                </label>
                <label className="flex items-center gap-2">
                  <span>Footer Text:</span>
                  <input
                    type="color"
                    value={settings.footer_text_color || '#E2E8F0'}
                    onChange={(e) => setSettings({ ...settings, footer_text_color: e.target.value })}
                  />
                </label>
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-navy-700">
                  Footer Background Image (Optional)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const url = await uploadImage(file, 'company-assets');
                      setSettings((s) => ({ ...s, footer_bg_image_url: url }));
                    }
                  }}
                  className="w-full rounded-xl border border-navy-200 px-3 py-1.5 text-xs"
                />
                {settings.footer_bg_image_url && (
                  <div className="mt-2 flex items-center gap-2">
                    <img src={settings.footer_bg_image_url} alt="Footer Bg" className="h-10 rounded border p-0.5" />
                    <button
                      type="button"
                      onClick={() => setSettings((s) => ({ ...s, footer_bg_image_url: null }))}
                      className="text-xs text-red-600 hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>
            </div>
            <button
              type="submit"
              className="rounded-xl bg-brand-blue px-5 py-2.5 text-sm font-semibold text-white"
            >
              Save Footer Settings
            </button>
          </form>

          <div className="rounded-2xl border border-navy-100 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-navy-900">Social Media Links</h3>
              <button
                type="button"
                onClick={() =>
                  setSocials([
                    ...socials,
                    { platform: 'LinkedIn', url: 'https://linkedin.com', icon_name: 'Linkedin', display_order: socials.length + 1, is_active: true },
                  ])
                }
                className="rounded-lg bg-navy-900 px-3 py-1.5 text-xs font-semibold text-white"
              >
                Add Link
              </button>
            </div>
            <div className="space-y-3">
              {socials.map((soc, idx) => (
                <div key={soc.id || idx} className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={soc.platform}
                    onChange={(e) =>
                      setSocials(socials.map((s, i) => (i === idx ? { ...s, platform: e.target.value } : s)))
                    }
                    className="w-32 rounded-lg border border-navy-200 px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    value={soc.url}
                    onChange={(e) =>
                      setSocials(socials.map((s, i) => (i === idx ? { ...s, url: e.target.value } : s)))
                    }
                    className="flex-1 rounded-lg border border-navy-200 px-2.5 py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => saveCollectionItem('social-links', soc)}
                    className="rounded-lg bg-brand-blue px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    Save
                  </button>
                  {soc.id && (
                    <button
                      type="button"
                      onClick={() => deleteCollectionItem('social-links', soc.id)}
                      className="rounded-lg p-1.5 text-red-500 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

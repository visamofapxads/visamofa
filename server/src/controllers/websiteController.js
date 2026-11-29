import { getSupabaseAdmin } from '../config/supabase.js';
import { env } from '../config/env.js';
import {
  contactMessageSchema,
  contactStatusSchema,
  slideSchema,
  socialLinkSchema,
  statisticSchema,
  stepSchema,
  testimonialSchema,
} from '../validators/schemas.js';
import { hashIp } from '../utils/security.js';
import { logAdminAction } from '../services/auditService.js';

export async function getPublicSiteData(req, res, next) {
  try {
    const supabase = getSupabaseAdmin();

    const [
      settingsRes,
      slidesRes,
      stepsRes,
      statsRes,
      reviewsRes,
      socialRes,
      seoRes,
    ] = await Promise.all([
      supabase.from('website_settings').select('*').eq('setting_key', 'default').maybeSingle(),
      supabase.from('homepage_slides').select('*').eq('is_active', true).order('display_order', { ascending: true }),
      supabase.from('how_it_works_steps').select('*').eq('is_visible', true).order('display_order', { ascending: true }),
      supabase.from('statistics').select('*').eq('is_enabled', true).order('display_order', { ascending: true }),
      supabase.from('testimonials').select('*').eq('is_published', true).order('display_order', { ascending: true }),
      supabase.from('social_links').select('*').eq('is_active', true).order('display_order', { ascending: true }),
      supabase.from('seo_settings').select('*'),
    ]);

    res.json({
      settings: settingsRes.data || {},
      slides: slidesRes.data || [],
      steps: stepsRes.data || [],
      statistics: statsRes.data || [],
      testimonials: reviewsRes.data || [],
      socialLinks: socialRes.data || [],
      seo: seoRes.data || [],
    });
  } catch (err) {
    next(err);
  }
}

export async function submitContactMessage(req, res, next) {
  try {
    const payload = contactMessageSchema.parse(req.body);
    const supabase = getSupabaseAdmin();

    const { data, error } = await supabase
      .from('contact_messages')
      .insert({
        full_name: payload.full_name,
        email: payload.email,
        phone: payload.phone,
        subject: payload.subject,
        message: payload.message,
        ip_hash: hashIp(req.ip),
      })
      .select('id, created_at')
      .single();

    if (error) throw error;

    res.status(201).json({
      id: data.id,
      message: 'Your message has been received. Our support team will respond shortly.',
    });
  } catch (err) {
    next(err);
  }
}

// ============================================================================
// Admin Website Settings & CMS CRUD
// ============================================================================

export async function updateWebsiteSettings(req, res, next) {
  try {
    const supabase = getSupabaseAdmin();
    const updates = { ...req.body };
    delete updates.id;
    delete updates.setting_key;
    delete updates.created_at;
    delete updates.updated_at;

    const { data, error } = await supabase
      .from('website_settings')
      .update(updates)
      .eq('setting_key', 'default')
      .select()
      .single();

    if (error) throw error;

    await logAdminAction({
      req,
      action: 'UPDATE_WEBSITE_SETTINGS',
      entityType: 'website_settings',
      entityId: data.id,
    });

    res.json({ settings: data, message: 'Website settings updated.' });
  } catch (err) {
    next(err);
  }
}

export async function uploadPublicAsset(req, res, next) {
  try {
    const file = req.file;
    const bucket = req.body.bucket === 'homepage-slides' ? 'homepage-slides' : 'company-assets';
    if (!file) return res.status(400).json({ error: 'No image file provided.' });

    const allowed = ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml'];
    if (!allowed.includes(file.mimetype)) {
      return res.status(400).json({ error: 'Invalid image format. Use PNG, JPEG, WebP, or SVG.' });
    }

    const supabase = getSupabaseAdmin();
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
    const storagePath = `uploads/${Date.now()}_${safeName}`;

    const { error: uploadErr } = await supabase.storage
      .from(bucket)
      .upload(storagePath, file.buffer, {
        contentType: file.mimetype,
        upsert: false,
      });

    if (uploadErr) throw uploadErr;

    const { data: pubData } = supabase.storage.from(bucket).getPublicUrl(storagePath);

    res.status(201).json({ url: pubData.publicUrl, path: storagePath, bucket });
  } catch (err) {
    next(err);
  }
}

// Generic CRUD factory for CMS tables
function makeCrudHandlers(tableName, schema, orderCol = 'display_order') {
  return {
    list: async (req, res, next) => {
      try {
        const supabase = getSupabaseAdmin();
        const { data, error } = await supabase
          .from(tableName)
          .select('*')
          .order(orderCol, { ascending: true });
        if (error) throw error;
        res.json({ items: data || [] });
      } catch (err) {
        next(err);
      }
    },
    create: async (req, res, next) => {
      try {
        const payload = schema.parse(req.body);
        const supabase = getSupabaseAdmin();
        const { data, error } = await supabase.from(tableName).insert(payload).select().single();
        if (error) throw error;
        await logAdminAction({ req, action: `CREATE_${tableName.toUpperCase()}`, entityType: tableName, entityId: data.id });
        res.status(201).json({ item: data });
      } catch (err) {
        next(err);
      }
    },
    update: async (req, res, next) => {
      try {
        const payload = schema.partial().parse(req.body);
        const supabase = getSupabaseAdmin();
        const { data, error } = await supabase
          .from(tableName)
          .update(payload)
          .eq('id', req.params.id)
          .select()
          .single();
        if (error || !data) return res.status(404).json({ error: 'Item not found.' });
        await logAdminAction({ req, action: `UPDATE_${tableName.toUpperCase()}`, entityType: tableName, entityId: data.id });
        res.json({ item: data });
      } catch (err) {
        next(err);
      }
    },
    remove: async (req, res, next) => {
      try {
        const supabase = getSupabaseAdmin();
        const { error } = await supabase.from(tableName).delete().eq('id', req.params.id);
        if (error) throw error;
        await logAdminAction({ req, action: `DELETE_${tableName.toUpperCase()}`, entityType: tableName, entityId: req.params.id });
        res.json({ message: 'Deleted successfully.' });
      } catch (err) {
        next(err);
      }
    },
  };
}

export const slidesCrud = makeCrudHandlers('homepage_slides', slideSchema);
export const stepsCrud = makeCrudHandlers('how_it_works_steps', stepSchema);
export const statisticsCrud = makeCrudHandlers('statistics', statisticSchema);
export const testimonialsCrud = makeCrudHandlers('testimonials', testimonialSchema);
export const socialLinksCrud = makeCrudHandlers('social_links', socialLinkSchema);

// Contact Messages Admin
export async function listContactMessages(req, res, next) {
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('contact_messages')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    res.json({ messages: data || [] });
  } catch (err) {
    next(err);
  }
}

export async function updateContactMessage(req, res, next) {
  try {
    const payload = contactStatusSchema.parse(req.body);
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('contact_messages')
      .update(payload)
      .eq('id', req.params.id)
      .select()
      .single();
    if (error || !data) return res.status(404).json({ error: 'Message not found.' });
    res.json({ message: data });
  } catch (err) {
    next(err);
  }
}

export async function deleteContactMessage(req, res, next) {
  try {
    const supabase = getSupabaseAdmin();
    const { error } = await supabase.from('contact_messages').delete().eq('id', req.params.id);
    if (error) throw error;
    res.json({ message: 'Contact message deleted.' });
  } catch (err) {
    next(err);
  }
}

// SEO Settings Admin
export async function listSeoSettings(req, res, next) {
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase.from('seo_settings').select('*').order('page_slug');
    if (error) throw error;
    res.json({ items: data || [] });
  } catch (err) {
    next(err);
  }
}

export async function upsertSeoSetting(req, res, next) {
  try {
    const { page_slug, ...rest } = req.body;
    if (!page_slug) return res.status(400).json({ error: 'page_slug is required.' });
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('seo_settings')
      .upsert({ page_slug, ...rest }, { onConflict: 'page_slug' })
      .select()
      .single();
    if (error) throw error;
    await logAdminAction({ req, action: 'UPSERT_SEO_SETTING', entityType: 'seo_settings', entityId: data.id });
    res.json({ item: data });
  } catch (err) {
    next(err);
  }
}

// Dynamic Sitemap.xml & Robots.txt
export async function getSitemapXml(req, res) {
  const baseUrl = env.siteUrl.replace(/\/$/, '');
  const routes = ['/', '/verify', '/how-it-works', '/statistics', '/reviews', '/contact', '/privacy-policy', '/terms'];
  const urls = routes
    .map((r) => `<url><loc>${baseUrl}${r}</loc><changefreq>weekly</changefreq><priority>${r === '/' || r === '/verify' ? '1.0' : '0.8'}</priority></url>`)
    .join('');

  res.header('Content-Type', 'application/xml');
  res.send(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`);
}

export async function getRobotsTxt(req, res) {
  const baseUrl = env.siteUrl.replace(/\/$/, '');
  res.header('Content-Type', 'text/plain');
  res.send(`User-agent: *\nAllow: /\nDisallow: /admin/\nSitemap: ${baseUrl}/sitemap.xml\n`);
}

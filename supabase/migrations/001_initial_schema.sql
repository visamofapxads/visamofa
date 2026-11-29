-- ============================================================================
-- VeriPass Global - Initial PostgreSQL Schema, Indexes, Storage & RLS Policies
-- ============================================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- 1. Helper Trigger Function for updated_at
-- ============================================================================
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- 2. Tables
-- ============================================================================

-- 2.1 profiles (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL DEFAULT 'Administrator',
  role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('super_admin', 'admin', 'operator')),
  avatar_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2.2 visa_records
CREATE TABLE IF NOT EXISTS public.visa_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  applicant_name TEXT NOT NULL,
  passport_number TEXT NOT NULL,
  reference_number TEXT NOT NULL UNIQUE,
  visa_number TEXT,
  visa_type TEXT NOT NULL DEFAULT 'Single Entry',
  nationality TEXT NOT NULL,
  birth_date DATE,
  passport_issue_date DATE,
  passport_expiry_date DATE,
  visa_issue_date DATE,
  visa_expiry_date DATE,
  place_of_issue TEXT,
  occupation TEXT,
  employer_name TEXT,
  visa_fees TEXT,
  application_number TEXT,
  applicant_photo_path TEXT,
  status TEXT NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Expired', 'Suspended', 'Pending')),
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for fast, case-insensitive verification and admin filtering
CREATE UNIQUE INDEX IF NOT EXISTS idx_visa_records_reference_upper
  ON public.visa_records (UPPER(TRIM(reference_number)));

CREATE INDEX IF NOT EXISTS idx_visa_records_passport_reference_upper
  ON public.visa_records (UPPER(TRIM(passport_number)), UPPER(TRIM(reference_number)));

CREATE INDEX IF NOT EXISTS idx_visa_records_status
  ON public.visa_records (status);

CREATE INDEX IF NOT EXISTS idx_visa_records_nationality
  ON public.visa_records (nationality);

CREATE INDEX IF NOT EXISTS idx_visa_records_created_at
  ON public.visa_records (created_at DESC);

-- 2.3 visa_documents (original untouched PDFs)
CREATE TABLE IF NOT EXISTS public.visa_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  visa_record_id UUID NOT NULL UNIQUE REFERENCES public.visa_records(id) ON DELETE CASCADE,
  storage_bucket TEXT NOT NULL DEFAULT 'original-visa-documents',
  storage_path TEXT NOT NULL,
  original_filename TEXT NOT NULL,
  mime_type TEXT NOT NULL DEFAULT 'application/pdf',
  file_size_bytes BIGINT NOT NULL,
  sha256_hash TEXT,
  uploaded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_visa_documents_record_id
  ON public.visa_documents (visa_record_id);

-- 2.4 verification_logs (privacy-safe audit of verification attempts)
CREATE TABLE IF NOT EXISTS public.verification_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  visa_record_id UUID REFERENCES public.visa_records(id) ON DELETE SET NULL,
  masked_passport TEXT NOT NULL,
  reference_number TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('success', 'not_found', 'inactive', 'rate_limited', 'no_document')),
  ip_hash TEXT,
  user_agent TEXT,
  response_time_ms INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_verification_logs_created_at
  ON public.verification_logs (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_verification_logs_status
  ON public.verification_logs (status);

-- 2.5 homepage_slides
CREATE TABLE IF NOT EXISTS public.homepage_slides (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  image_url TEXT NOT NULL,
  cta_text TEXT NOT NULL DEFAULT 'Verify Visa Now',
  cta_link TEXT NOT NULL DEFAULT '/verify',
  display_order INTEGER NOT NULL DEFAULT 1,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2.6 how_it_works_steps
CREATE TABLE IF NOT EXISTS public.how_it_works_steps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  step_number INTEGER NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  icon_name TEXT NOT NULL DEFAULT 'FileCheck',
  display_order INTEGER NOT NULL DEFAULT 1,
  is_visible BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2.7 statistics
CREATE TABLE IF NOT EXISTS public.statistics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  stat_key TEXT NOT NULL UNIQUE,
  label TEXT NOT NULL,
  value_numeric NUMERIC NOT NULL DEFAULT 0,
  value_suffix TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  display_order INTEGER NOT NULL DEFAULT 1,
  is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2.8 testimonials
CREATE TABLE IF NOT EXISTS public.testimonials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name TEXT NOT NULL,
  customer_country TEXT NOT NULL,
  customer_image_url TEXT,
  review_text TEXT NOT NULL,
  rating INTEGER NOT NULL DEFAULT 5 CHECK (rating BETWEEN 1 AND 5),
  display_order INTEGER NOT NULL DEFAULT 1,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2.9 contact_messages
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'unread' CHECK (status IN ('unread', 'read', 'replied', 'archived')),
  ip_hash TEXT,
  admin_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_contact_messages_status
  ON public.contact_messages (status, created_at DESC);

-- 2.10 website_settings (singleton configuration)
CREATE TABLE IF NOT EXISTS public.website_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  setting_key TEXT NOT NULL UNIQUE DEFAULT 'default',
  company_name TEXT NOT NULL DEFAULT 'VeriPass Global',
  logo_url TEXT,
  footer_logo_url TEXT,
  favicon_url TEXT,
  website_title TEXT NOT NULL DEFAULT 'VeriPass Global — International Visa Verification Platform',
  website_description TEXT NOT NULL DEFAULT 'Secure visa record verification and original document retrieval platform.',
  contact_email TEXT NOT NULL DEFAULT 'support@veripassglobal.com',
  contact_phone TEXT NOT NULL DEFAULT '+1 (800) 555-0194',
  office_address TEXT NOT NULL DEFAULT '1200 Diplomatic Plaza, Suite 400, Washington, DC 20005',
  business_hours TEXT NOT NULL DEFAULT 'Mon - Fri: 08:00 AM - 06:00 PM (UTC)',
  timezone TEXT NOT NULL DEFAULT 'UTC',
  map_embed_url TEXT,
  announcement_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  announcement_text TEXT NOT NULL DEFAULT '24/7 Automated Visa Document Verification — Instant Encrypted PDF Retrieval',
  announcement_link TEXT DEFAULT '/verify',
  announcement_bg_color TEXT NOT NULL DEFAULT '#0B1B3D',
  announcement_text_color TEXT NOT NULL DEFAULT '#FFFFFF',
  header_links JSONB NOT NULL DEFAULT '[
    {"label": "Home", "path": "/"},
    {"label": "Verify Visa", "path": "/verify"},
    {"label": "How It Works", "path": "/how-it-works"},
    {"label": "Statistics", "path": "/statistics"},
    {"label": "Reviews", "path": "/reviews"},
    {"label": "Contact Us", "path": "/contact"}
  ]'::jsonb,
  footer_description TEXT NOT NULL DEFAULT 'Independent visa document verification and secure original PDF retrieval service for international travelers, employers, and institutions.',
  footer_quick_links JSONB NOT NULL DEFAULT '[
    {"label": "Home", "path": "/"},
    {"label": "Verify Visa", "path": "/verify"},
    {"label": "How It Works", "path": "/how-it-works"},
    {"label": "Statistics", "path": "/statistics"},
    {"label": "Reviews", "path": "/reviews"}
  ]'::jsonb,
  footer_support_links JSONB NOT NULL DEFAULT '[
    {"label": "Contact Us", "path": "/contact"},
    {"label": "Help Center", "path": "/how-it-works"},
    {"label": "Privacy Policy", "path": "/privacy-policy"},
    {"label": "Terms & Conditions", "path": "/terms"}
  ]'::jsonb,
  footer_copyright_text TEXT NOT NULL DEFAULT 'All rights reserved.',
  footer_additional_text TEXT NOT NULL DEFAULT 'Independent verification service. Not affiliated with any government agency.',
  footer_bg_color TEXT NOT NULL DEFAULT '#08132B',
  footer_text_color TEXT NOT NULL DEFAULT '#E2E8F0',
  verification_section_title TEXT NOT NULL DEFAULT 'Verify Your Visa Document',
  verification_section_subtitle TEXT NOT NULL DEFAULT 'Enter both your passport number and reference number to verify record status and securely download your original visa PDF.',
  reviews_scroll_speed INTEGER NOT NULL DEFAULT 35,
  reviews_scroll_direction TEXT NOT NULL DEFAULT 'left' CHECK (reviews_scroll_direction IN ('left', 'right')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2.11 social_links
CREATE TABLE IF NOT EXISTS public.social_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  platform TEXT NOT NULL,
  url TEXT NOT NULL,
  icon_name TEXT NOT NULL DEFAULT 'Globe',
  display_order INTEGER NOT NULL DEFAULT 1,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2.12 seo_settings
CREATE TABLE IF NOT EXISTS public.seo_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  page_slug TEXT NOT NULL UNIQUE,
  meta_title TEXT NOT NULL,
  meta_description TEXT NOT NULL,
  meta_keywords TEXT DEFAULT '',
  og_image_url TEXT,
  canonical_url TEXT,
  robots_index BOOLEAN NOT NULL DEFAULT TRUE,
  robots_follow BOOLEAN NOT NULL DEFAULT TRUE,
  google_site_verification TEXT DEFAULT '',
  google_analytics_id TEXT DEFAULT '',
  google_tag_manager_id TEXT DEFAULT '',
  backlink_strategy JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2.13 import_jobs
CREATE TABLE IF NOT EXISTS public.import_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  filename TEXT NOT NULL,
  file_type TEXT NOT NULL CHECK (file_type IN ('csv', 'xlsx')),
  total_rows INTEGER NOT NULL DEFAULT 0,
  valid_rows INTEGER NOT NULL DEFAULT 0,
  failed_rows INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'completed' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
  error_report JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2.14 audit_logs
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  actor_email TEXT,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  ip_hash TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at
  ON public.audit_logs (created_at DESC);

-- ============================================================================
-- 3. Updated_at Triggers
-- ============================================================================
DO $$
DECLARE
  tbl TEXT;
  tables TEXT[] := ARRAY[
    'profiles', 'visa_records', 'visa_documents', 'homepage_slides',
    'how_it_works_steps', 'statistics', 'testimonials', 'contact_messages',
    'website_settings', 'social_links', 'seo_settings', 'import_jobs'
  ];
BEGIN
  FOREACH tbl IN ARRAY tables LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_%I_updated_at ON public.%I;', tbl, tbl);
    EXECUTE format('CREATE TRIGGER trg_%I_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();', tbl, tbl);
  END LOOP;
END $$;

-- ============================================================================
-- 4. Auto-create Profile on Supabase Auth Signup
-- ============================================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'Administrator'),
    COALESCE(NEW.raw_user_meta_data->>'role', 'admin')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================================
-- 5. Row Level Security (RLS)
-- ============================================================================
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid()
      AND role IN ('super_admin', 'admin', 'operator')
      AND is_active = TRUE
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- Enable RLS on all 14 tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.visa_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.visa_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.verification_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.homepage_slides ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.how_it_works_steps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.statistics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.website_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.social_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.seo_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.import_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Public read policies (non-sensitive CMS tables only)
CREATE POLICY "Public can read active slides" ON public.homepage_slides
  FOR SELECT USING (is_active = TRUE);

CREATE POLICY "Public can read visible steps" ON public.how_it_works_steps
  FOR SELECT USING (is_visible = TRUE);

CREATE POLICY "Public can read enabled statistics" ON public.statistics
  FOR SELECT USING (is_enabled = TRUE);

CREATE POLICY "Public can read published testimonials" ON public.testimonials
  FOR SELECT USING (is_published = TRUE);

CREATE POLICY "Public can read website settings" ON public.website_settings
  FOR SELECT USING (TRUE);

CREATE POLICY "Public can read active social links" ON public.social_links
  FOR SELECT USING (is_active = TRUE);

CREATE POLICY "Public can read seo settings" ON public.seo_settings
  FOR SELECT USING (TRUE);

-- Admin full-access policies
CREATE POLICY "Admins can view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id OR public.is_admin());

CREATE POLICY "Admins can manage profiles" ON public.profiles
  FOR ALL USING (public.is_admin());

CREATE POLICY "Admins full access visa_records" ON public.visa_records
  FOR ALL USING (public.is_admin());

CREATE POLICY "Admins full access visa_documents" ON public.visa_documents
  FOR ALL USING (public.is_admin());

CREATE POLICY "Admins full access verification_logs" ON public.verification_logs
  FOR ALL USING (public.is_admin());

CREATE POLICY "Admins full access homepage_slides" ON public.homepage_slides
  FOR ALL USING (public.is_admin());

CREATE POLICY "Admins full access how_it_works_steps" ON public.how_it_works_steps
  FOR ALL USING (public.is_admin());

CREATE POLICY "Admins full access statistics" ON public.statistics
  FOR ALL USING (public.is_admin());

CREATE POLICY "Admins full access testimonials" ON public.testimonials
  FOR ALL USING (public.is_admin());

CREATE POLICY "Admins full access contact_messages" ON public.contact_messages
  FOR ALL USING (public.is_admin());

CREATE POLICY "Admins full access website_settings" ON public.website_settings
  FOR ALL USING (public.is_admin());

CREATE POLICY "Admins full access social_links" ON public.social_links
  FOR ALL USING (public.is_admin());

CREATE POLICY "Admins full access seo_settings" ON public.seo_settings
  FOR ALL USING (public.is_admin());

CREATE POLICY "Admins full access import_jobs" ON public.import_jobs
  FOR ALL USING (public.is_admin());

CREATE POLICY "Admins full access audit_logs" ON public.audit_logs
  FOR ALL USING (public.is_admin());

-- ============================================================================
-- 6. Supabase Storage Buckets & Policies
-- ============================================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('company-assets', 'company-assets', TRUE, 5242880, ARRAY['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml']),
  ('homepage-slides', 'homepage-slides', TRUE, 10485760, ARRAY['image/png', 'image/jpeg', 'image/webp']),
  ('applicant-photos', 'applicant-photos', FALSE, 5242880, ARRAY['image/png', 'image/jpeg', 'image/webp']),
  ('original-visa-documents', 'original-visa-documents', FALSE, 20971520, ARRAY['application/pdf'])
ON CONFLICT (id) DO NOTHING;

-- Public read for company-assets and homepage-slides
CREATE POLICY "Public read company-assets" ON storage.objects
  FOR SELECT USING (bucket_id IN ('company-assets', 'homepage-slides'));

-- Admin write/read for all buckets
CREATE POLICY "Admin full storage access" ON storage.objects
  FOR ALL USING (public.is_admin());

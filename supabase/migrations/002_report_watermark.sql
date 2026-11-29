-- Add optional company watermark & header banner URLs for company-issued verification reports
ALTER TABLE public.website_settings
  ADD COLUMN IF NOT EXISTS report_watermark_url TEXT,
  ADD COLUMN IF NOT EXISTS report_banner_url TEXT,
  ADD COLUMN IF NOT EXISTS report_header_title TEXT NOT NULL DEFAULT 'Company Verification Record Summary';

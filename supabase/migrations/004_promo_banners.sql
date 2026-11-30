-- Add promotional banners JSONB array to website_settings
ALTER TABLE public.website_settings
  ADD COLUMN IF NOT EXISTS promo_banners JSONB NOT NULL DEFAULT '[]'::jsonb;

-- Add order_number and visa_document_number to visa_records + footer_bg_image_url to website_settings
ALTER TABLE public.visa_records
  ADD COLUMN IF NOT EXISTS order_number TEXT,
  ADD COLUMN IF NOT EXISTS visa_document_number TEXT;

CREATE INDEX IF NOT EXISTS idx_visa_records_order_upper
  ON public.visa_records (UPPER(TRIM(order_number)));

CREATE INDEX IF NOT EXISTS idx_visa_records_visa_doc_upper
  ON public.visa_records (UPPER(TRIM(visa_document_number)));

CREATE INDEX IF NOT EXISTS idx_visa_records_visa_number_upper
  ON public.visa_records (UPPER(TRIM(visa_number)));

CREATE INDEX IF NOT EXISTS idx_visa_records_app_number_upper
  ON public.visa_records (UPPER(TRIM(application_number)));

ALTER TABLE public.website_settings
  ADD COLUMN IF NOT EXISTS footer_bg_image_url TEXT;

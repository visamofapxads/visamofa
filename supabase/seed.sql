-- ============================================================================
-- VeriPass Global - Initial Seed Data (CMS & Configuration Defaults)
-- Note: No hardcoded demo visa records are seeded in production.
-- ============================================================================

-- 1. Website Settings (Singleton)
INSERT INTO public.website_settings (setting_key)
VALUES ('default')
ON CONFLICT (setting_key) DO NOTHING;

-- 2. Homepage Slides (2 slides)
INSERT INTO public.homepage_slides (title, description, image_url, cta_text, cta_link, display_order, is_active)
SELECT * FROM (VALUES
  (
    'Instant International Visa Document Verification',
    'Verify visa records in seconds using your passport number and unique reference number. Access encrypted original PDF documents with confidence.',
    'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=1800&q=80',
    'Verify Visa Now',
    '/verify',
    1,
    TRUE
  ),
  (
    'Trusted Security for Travelers, Employers & Institutions',
    'Built with strict data protection, short-lived encrypted download links, and dual-credential matching to protect applicant privacy.',
    'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=1800&q=80',
    'How Verification Works',
    '/how-it-works',
    2,
    TRUE
  )
) AS v(title, description, image_url, cta_text, cta_link, display_order, is_active)
WHERE NOT EXISTS (SELECT 1 FROM public.homepage_slides);

-- 3. How It Works Steps (3 steps)
INSERT INTO public.how_it_works_steps (step_number, title, description, icon_name, display_order, is_visible)
SELECT * FROM (VALUES
  (1, 'Enter Details', 'Enter your passport number and reference number in our secure verification form.', 'KeyRound', 1, TRUE),
  (2, 'Instant Verification', 'Our system securely checks both details against available verification records.', 'ShieldCheck', 2, TRUE),
  (3, 'Get Results', 'If a matching record is available, securely access the associated original PDF document.', 'FileDown', 3, TRUE)
) AS v(step_number, title, description, icon_name, display_order, is_visible)
WHERE NOT EXISTS (SELECT 1 FROM public.how_it_works_steps);

-- 4. Statistics (Admin-controlled values with clear descriptions)
INSERT INTO public.statistics (stat_key, label, value_numeric, value_suffix, description, display_order, is_enabled)
VALUES
  ('total_verifications', 'Total Verification Processes', 12450, '+', 'Cumulative verification lookups processed by the platform (configurable by administrator).', 1, TRUE),
  ('countries_supported', 'Countries Supported', 48, '+', 'Number of issuing jurisdictions and nationalities supported in active records.', 2, TRUE),
  ('accuracy_rate', 'Match Precision Rate', 99.9, '%', 'Dual-credential exact match rate across validated passport and reference pairs.', 3, TRUE),
  ('avg_response_time', 'Average Response Time', 180, 'ms', 'Typical server-side verification lookup latency.', 4, TRUE)
ON CONFLICT (stat_key) DO NOTHING;

-- 5. Testimonials (Sample editable CMS reviews)
INSERT INTO public.testimonials (customer_name, customer_country, customer_image_url, review_text, rating, display_order, is_published)
SELECT * FROM (VALUES
  ('Tariq Al-Mansoor', 'Saudi Arabia', NULL, 'Retrieving our employee visa document took less than five seconds. The dual-credential check gives our HR team real peace of mind.', 5, 1, TRUE),
  ('Elena Petrova', 'Germany', NULL, 'Clean interface and immediate PDF download. We use it regularly to confirm travel documentation before onboarding.', 5, 2, TRUE),
  ('Marcus Chen', 'Singapore', NULL, 'Having the untouched original PDF available via a secure, expiring link is exactly what our compliance department needed.', 5, 3, TRUE),
  ('Fatima Zahra', 'Morocco', NULL, 'Simple, clear, and works seamlessly on mobile when checking visa status at the airport.', 5, 4, TRUE)
) AS v(customer_name, customer_country, customer_image_url, review_text, rating, display_order, is_published)
WHERE NOT EXISTS (SELECT 1 FROM public.testimonials);

-- 6. Social Links
INSERT INTO public.social_links (platform, url, icon_name, display_order, is_active)
SELECT * FROM (VALUES
  ('LinkedIn', 'https://linkedin.com', 'Linkedin', 1, TRUE),
  ('X / Twitter', 'https://x.com', 'Twitter', 2, TRUE),
  ('Facebook', 'https://facebook.com', 'Facebook', 3, TRUE),
  ('Email', 'mailto:support@veripassglobal.com', 'Mail', 4, TRUE)
) AS v(platform, url, icon_name, display_order, is_active)
WHERE NOT EXISTS (SELECT 1 FROM public.social_links);

-- 7. SEO Settings
INSERT INTO public.seo_settings (page_slug, meta_title, meta_description, meta_keywords, canonical_url, backlink_strategy)
VALUES
  (
    'global',
    'VeriPass Global — Secure Visa Document Verification',
    'Verify visa records securely with passport number and reference number. Access original visa PDF documents via encrypted, time-limited links.',
    'visa verification, passport verification, visa status check, visa pdf download',
    'https://veripassglobal.com',
    '[
      {"source": "International Chamber of Commerce Directories", "type": "Business Directory", "status": "Planned", "notes": "Submit verified corporate profile for B2B travel compliance."},
      {"source": "Global Mobility & HR Association Blogs", "type": "Guest Article", "status": "Outreach", "notes": "Publish educational guide on verifying employment visa authenticity."},
      {"source": "University International Student Offices", "type": "Resource Link", "status": "Planned", "notes": "Offer documentation verification resource for incoming students."}
    ]'::jsonb
  ),
  ('home', 'VeriPass Global — International Visa Verification Platform', 'Instant dual-credential visa verification and secure original PDF retrieval.', 'visa verification, reference number check', 'https://veripassglobal.com/', '[]'::jsonb),
  ('verify', 'Verify Visa — VeriPass Global', 'Enter your passport number and reference number to verify your visa record and download the original PDF.', 'verify visa, passport number, reference number', 'https://veripassglobal.com/verify', '[]'::jsonb),
  ('how-it-works', 'How It Works — VeriPass Global', 'Learn how our 3-step dual-credential visa verification process works.', 'how visa verification works, verification steps', 'https://veripassglobal.com/how-it-works', '[]'::jsonb),
  ('statistics', 'Verification Statistics — VeriPass Global', 'Platform verification metrics, supported countries, and response times.', 'visa verification statistics, countries supported', 'https://veripassglobal.com/statistics', '[]'::jsonb),
  ('reviews', 'Customer Reviews — VeriPass Global', 'Read verified client testimonials from travelers, employers, and agencies.', 'veripass reviews, visa verification testimonials', 'https://veripassglobal.com/reviews', '[]'::jsonb),
  ('contact', 'Contact Us — VeriPass Global', 'Reach our support team for visa verification assistance or enterprise inquiries.', 'contact veripass, visa verification support', 'https://veripassglobal.com/contact', '[]'::jsonb),
  ('privacy-policy', 'Privacy Policy — VeriPass Global', 'How we protect passport numbers, reference numbers, and personal documents.', 'privacy policy, visa data protection', 'https://veripassglobal.com/privacy-policy', '[]'::jsonb),
  ('terms', 'Terms & Conditions — VeriPass Global', 'Terms of use for the VeriPass Global verification platform.', 'terms and conditions, visa verification terms', 'https://veripassglobal.com/terms', '[]'::jsonb)
ON CONFLICT (page_slug) DO NOTHING;

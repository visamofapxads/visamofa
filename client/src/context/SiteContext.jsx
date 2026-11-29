import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../services/api';

const DEFAULT_SETTINGS = {
  company_name: 'VeriPass Global',
  logo_url: null,
  footer_logo_url: null,
  website_title: 'VeriPass Global — International Visa Verification Platform',
  website_description: 'Secure visa record verification and original document retrieval platform.',
  contact_email: 'support@veripassglobal.com',
  contact_phone: '+1 (800) 555-0194',
  office_address: '1200 Diplomatic Plaza, Suite 400, Washington, DC 20005',
  business_hours: 'Mon - Fri: 08:00 AM - 06:00 PM (UTC)',
  announcement_enabled: true,
  announcement_text: '24/7 Automated Visa Document Verification — Instant Encrypted PDF Retrieval',
  announcement_link: '/verify',
  announcement_bg_color: '#0B1B3D',
  announcement_text_color: '#FFFFFF',
  header_links: [
    { label: 'Home', path: '/' },
    { label: 'Verify Visa', path: '/verify' },
    { label: 'How It Works', path: '/how-it-works' },
    { label: 'Statistics', path: '/statistics' },
    { label: 'Reviews', path: '/reviews' },
    { label: 'Contact Us', path: '/contact' },
  ],
  footer_description:
    'Independent visa document verification and secure original PDF retrieval service for international travelers, employers, and institutions.',
  footer_quick_links: [
    { label: 'Home', path: '/' },
    { label: 'Verify Visa', path: '/verify' },
    { label: 'How It Works', path: '/how-it-works' },
    { label: 'Statistics', path: '/statistics' },
    { label: 'Reviews', path: '/reviews' },
  ],
  footer_support_links: [
    { label: 'Contact Us', path: '/contact' },
    { label: 'Help Center', path: '/how-it-works' },
    { label: 'Privacy Policy', path: '/privacy-policy' },
    { label: 'Terms & Conditions', path: '/terms' },
  ],
  footer_copyright_text: 'All rights reserved.',
  footer_additional_text: 'Independent verification service. Not affiliated with any government agency.',
  footer_bg_color: '#08132B',
  footer_text_color: '#E2E8F0',
  verification_section_title: 'Verify Your Visa Document',
  verification_section_subtitle:
    'Enter both your passport number and reference number to verify record status and securely download your original visa PDF.',
  reviews_scroll_speed: 35,
  reviews_scroll_direction: 'left',
};

const SiteContext = createContext(null);

export function SiteProvider({ children }) {
  const [siteData, setSiteData] = useState({
    settings: DEFAULT_SETTINGS,
    slides: [],
    steps: [],
    statistics: [],
    testimonials: [],
    socialLinks: [],
    seo: [],
  });
  const [loading, setLoading] = useState(true);

  const refreshSiteData = useCallback(async () => {
    try {
      const { data } = await api.get('/site');
      setSiteData({
        settings: { ...DEFAULT_SETTINGS, ...(data.settings || {}) },
        slides: data.slides || [],
        steps: data.steps || [],
        statistics: data.statistics || [],
        testimonials: data.testimonials || [],
        socialLinks: data.socialLinks || [],
        seo: data.seo || [],
      });
    } catch {
      // Keep structural defaults if API/Supabase is not yet configured
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSiteData();
  }, [refreshSiteData]);

  return (
    <SiteContext.Provider value={{ ...siteData, loading, refreshSiteData }}>
      {children}
    </SiteContext.Provider>
  );
}

export function useSite() {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error('useSite must be used within SiteProvider');
  return ctx;
}

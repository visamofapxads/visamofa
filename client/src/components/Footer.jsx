import { Link } from 'react-router-dom';
import { Facebook, Globe, Instagram, Linkedin, Mail, ShieldCheck, Twitter } from 'lucide-react';
import { useSite } from '../context/SiteContext';

const ICON_MAP = {
  Linkedin,
  Twitter,
  Facebook,
  Instagram,
  Mail,
  Globe,
};

export default function Footer() {
  const { settings, socialLinks } = useSite();
  const currentYear = new Date().getFullYear();

  const quickLinks = Array.isArray(settings?.footer_quick_links) ? settings.footer_quick_links : [];
  const supportLinks = Array.isArray(settings?.footer_support_links) ? settings.footer_support_links : [];

  return (
    <footer
      style={{
        backgroundColor: settings.footer_bg_color || '#08132B',
        color: settings.footer_text_color || '#E2E8F0',
        ...(settings.footer_bg_image_url
          ? {
              backgroundImage: `linear-gradient(rgba(8, 19, 43, 0.88), rgba(8, 19, 43, 0.94)), url(${settings.footer_bg_image_url})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }
          : {}),
      }}
      className="border-t border-white/10"
    >
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Column 1: Company Info & Socials */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-3">
              {settings.footer_logo_url || settings.logo_url ? (
                <img
                  src={settings.footer_logo_url || settings.logo_url}
                  alt={settings.company_name}
                  className="h-9 w-auto max-w-[160px] object-contain brightness-0 invert"
                />
              ) : (
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-blue to-brand-purple text-white">
                  <ShieldCheck className="h-5 w-5" />
                </div>
              )}
              <span className="font-display text-xl font-bold text-white">
                {settings.company_name || 'VeriPass Global'}
              </span>
            </div>

            <p className="mt-4 max-w-sm text-sm leading-relaxed opacity-80">
              {settings.footer_description}
            </p>

            {/* Social Media Icons */}
            <div className="mt-6 flex items-center gap-3">
              {(socialLinks || []).map((item) => {
                const Icon = ICON_MAP[item.icon_name] || Globe;
                return (
                  <a
                    key={item.id || item.platform}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={item.platform}
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white/80 transition hover:border-brand-blue hover:bg-brand-blue hover:text-white"
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div className="md:col-span-3 md:col-start-7">
            <h3 className="font-display text-sm font-semibold tracking-wide text-white">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {quickLinks.map((link) => (
                <li key={link.path}>
                  <Link
                    to={link.path}
                    className="opacity-75 transition hover:text-white hover:opacity-100"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Support */}
          <div className="md:col-span-3">
            <h3 className="font-display text-sm font-semibold tracking-wide text-white">
              Support
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {supportLinks.map((link) => (
                <li key={link.path}>
                  <Link
                    to={link.path}
                    className="opacity-75 transition hover:text-white hover:opacity-100"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 text-xs opacity-70 sm:flex-row sm:items-center">
          <p>
            &copy; {currentYear} {settings.company_name || 'VeriPass Global'}.{' '}
            {settings.footer_copyright_text || 'All rights reserved.'}
          </p>
          {settings.footer_additional_text && <p>{settings.footer_additional_text}</p>}
        </div>
      </div>
    </footer>
  );
}

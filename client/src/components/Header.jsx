import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, ShieldCheck, X } from 'lucide-react';
import { useSite } from '../context/SiteContext';

export default function Header() {
  const { settings } = useSite();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = Array.isArray(settings?.header_links) ? settings.header_links : [];

  return (
    <header className="sticky top-0 z-40 border-b border-navy-100 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:h-20 lg:px-8">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-3 focus:outline-none">
          {settings.logo_url ? (
            <img
              src={settings.logo_url}
              alt={settings.company_name || 'Company Logo'}
              className="h-9 w-auto max-w-[160px] object-contain"
            />
          ) : (
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-navy-900 via-brand-blue to-brand-purple text-white shadow-sm">
              <ShieldCheck className="h-5 w-5" />
            </div>
          )}
          <span className="font-display text-lg font-bold tracking-tight text-navy-900 sm:text-xl">
            {settings.company_name || 'VeriPass Global'}
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          {navLinks.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-navy-50 text-brand-blue'
                    : 'text-navy-600 hover:bg-navy-50/70 hover:text-navy-900'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Desktop CTA */}
        <div className="hidden items-center gap-3 lg:flex">
          <Link
            to="/verify"
            className="rounded-lg bg-brand-blue px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-blue-dark focus:outline-none focus:ring-2 focus:ring-brand-blue focus:ring-offset-2"
          >
            Verify Visa
          </Link>
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-lg p-2 text-navy-700 hover:bg-navy-50 lg:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="border-t border-navy-100 bg-white px-4 pb-5 pt-3 lg:hidden">
          <nav className="flex flex-col space-y-1" aria-label="Mobile navigation">
            {navLinks.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2.5 text-sm font-medium ${
                    isActive
                      ? 'bg-navy-50 text-brand-blue'
                      : 'text-navy-700 hover:bg-navy-50'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <Link
              to="/verify"
              onClick={() => setMobileOpen(false)}
              className="mt-3 block rounded-lg bg-brand-blue px-4 py-2.5 text-center text-sm font-semibold text-white"
            >
              Verify Visa Now
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}

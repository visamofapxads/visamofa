import { useEffect } from 'react';
import AnnouncementBar from '../components/AnnouncementBar';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { useSite } from '../context/SiteContext';

export default function PublicLayout({ children, pageSlug = 'home', title, description }) {
  const { seo, settings } = useSite();

  useEffect(() => {
    const matchedSeo = seo.find((s) => s.page_slug === pageSlug) || seo.find((s) => s.page_slug === 'global');
    const resolvedTitle = title || matchedSeo?.meta_title || settings.website_title;
    const resolvedDesc = description || matchedSeo?.meta_description || settings.website_description;

    if (resolvedTitle) document.title = resolvedTitle;

    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.setAttribute('name', 'description');
      document.head.appendChild(metaDesc);
    }
    if (resolvedDesc) metaDesc.setAttribute('content', resolvedDesc);

    if (settings.favicon_url) {
      let link = document.querySelector("link[rel~='icon']");
      if (!link) {
        link = document.createElement('link');
        link.rel = 'icon';
        document.head.appendChild(link);
      }
      link.href = settings.favicon_url;
    }
  }, [seo, settings, pageSlug, title, description]);

  return (
    <div className="flex min-h-screen flex-col bg-white text-navy-900">
      <AnnouncementBar />
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

import { Link } from 'react-router-dom';
import { ArrowUpRight, ShieldCheck } from 'lucide-react';
import { useSite } from '../context/SiteContext';

export default function AnnouncementBar() {
  const { settings } = useSite();

  if (!settings?.announcement_enabled || !settings?.announcement_text) {
    return null;
  }

  const content = (
    <div className="mx-auto flex max-w-7xl items-center justify-center gap-2 px-4 py-2 text-center text-xs font-medium sm:text-sm">
      <ShieldCheck className="h-4 w-4 shrink-0 opacity-90" />
      <span className="truncate sm:whitespace-normal">{settings.announcement_text}</span>
      {settings.announcement_link && <ArrowUpRight className="h-3.5 w-3.5 shrink-0 opacity-85" />}
    </div>
  );

  return (
    <div
      style={{
        backgroundColor: settings.announcement_bg_color || '#0B1B3D',
        color: settings.announcement_text_color || '#FFFFFF',
      }}
      className="w-full transition-colors"
    >
      {settings.announcement_link ? (
        settings.announcement_link.startsWith('http') ? (
          <a
            href={settings.announcement_link}
            target="_blank"
            rel="noopener noreferrer"
            className="block hover:opacity-90"
          >
            {content}
          </a>
        ) : (
          <Link to={settings.announcement_link} className="block hover:opacity-90">
            {content}
          </Link>
        )
      ) : (
        content
      )}
    </div>
  );
}

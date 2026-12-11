import type { Metadata } from 'next';
import '@fontsource-variable/cormorant';
import '@fontsource-variable/cormorant/wght-italic.css';
import '@fontsource-variable/jost';
import './globals.css';
import { getSettings } from '@/lib/data';

// Content comes from the admin panel, so every page is rendered per request.
export const dynamic = 'force-dynamic';

export function generateMetadata(): Metadata {
  const s = getSettings();
  return {
    metadataBase: /^https?:\/\//i.test(s.site_url) ? new URL(s.site_url) : undefined,
    title: { default: `${s.brand} — ${s.tagline}`, template: `%s — ${s.brand}` },
    description: s.hero_text,
    robots: process.env.SITE_NOINDEX === '1' ? { index: false, follow: false } : undefined,
  };
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" dir="ltr">
      <body>{children}</body>
    </html>
  );
}

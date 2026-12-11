import Announcement from '@/components/Announcement';
import Footer from '@/components/Footer';
import Header from '@/components/Header';
import { getSettings, listCategories, listSocials } from '@/lib/data';
import { lines } from '@/lib/format';

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  const settings = getSettings();
  const categories = listCategories();
  const socials = listSocials();
  const accent = /^#[0-9a-f]{6}$/i.test(settings.accent) ? settings.accent : '#a88a5b';

  return (
    <div className="site" style={{ '--accent': accent } as React.CSSProperties}>
      <Announcement items={lines(settings.announcement)} />
      <Header settings={settings} categories={categories} socials={socials} />
      <main>{children}</main>
      <Footer settings={settings} categories={categories} socials={socials} />
    </div>
  );
}

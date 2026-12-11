import Link from 'next/link';
import type { Category, Settings } from '@/lib/data';
import { thumb } from '@/lib/format';
import { buildLink, PLATFORMS, type Channel } from '@/lib/social';
import { Wordmark } from './Logo';
import MobileMenu from './MobileMenu';
import SocialIcon from './SocialIcon';

export default function Header({
  settings,
  categories,
  socials,
}: {
  settings: Settings;
  categories: Category[];
  socials: Channel[];
}) {
  const tiles = categories.filter((c) => c.image).slice(0, 4);
  return (
    <header className="hdr">
      <div className="hdr-in wrap">
        <div className="hdr-start">
          <MobileMenu
            brand={settings.brand}
            categories={categories.map(({ slug, name, count }) => ({ slug, name, count }))}
          />
          <nav className="hdr-nav" aria-label="Main">
            <div className="nav-item">
              <Link className="top" href="/collection">
                Collections
              </Link>
              <div className="mega">
                <div className="mega-in wrap">
                  <div>
                    <span className="eyebrow">Collections</span>
                    <div className="mega-list">
                      <Link href="/collection">All pieces</Link>
                      {categories.map((c) => (
                        <Link key={c.id} href={`/collection/${c.slug}`}>
                          {c.name}
                          <small>{c.count}</small>
                        </Link>
                      ))}
                    </div>
                  </div>
                  <div className="mega-tiles">
                    {tiles.map((c) => (
                      <Link key={c.id} href={`/collection/${c.slug}`} className="mega-tile">
                        <div className="frame">
                          <img src={thumb(c.image)} alt="" loading="lazy" />
                        </div>
                        {c.name}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            <Link className="top" href="/about">
              The atelier
            </Link>
            <Link className="top" href="/#order">
              Order
            </Link>
          </nav>
        </div>

        <Link href="/" className="brand">
          <Wordmark title={settings.brand} />
        </Link>

        <div className="hdr-end">
          {socials.slice(0, 4).map((c) => {
            const href = buildLink(c.platform, c.value);
            if (!href) return null;
            const label = c.label || PLATFORMS[c.platform].label;
            return (
              <a key={c.id} className="soc" href={href} target="_blank" rel="noopener noreferrer" aria-label={label} title={label}>
                <SocialIcon platform={c.platform} />
              </a>
            );
          })}
        </div>
      </div>
    </header>
  );
}

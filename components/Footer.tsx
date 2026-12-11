import Link from 'next/link';
import type { Category, Settings } from '@/lib/data';
import { buildLink, PLATFORMS, type Channel } from '@/lib/social';
import { Wordmark } from './Logo';
import SocialIcon from './SocialIcon';
import TehranClock from './TehranClock';

export default function Footer({
  settings,
  categories,
  socials,
}: {
  settings: Settings;
  categories: Category[];
  socials: Channel[];
}) {
  return (
    <footer className="ftr">
      <div className="wrap">
        <div className="ftr-top">
          <p className="note">{settings.footer_note}</p>
          <div>
            <h3>Collections</h3>
            <ul>
              <li>
                <Link href="/collection">All pieces</Link>
              </li>
              {categories.map((c) => (
                <li key={c.id}>
                  <Link href={`/collection/${c.slug}`}>
                    {c.name} <small>{c.count}</small>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3>The house</h3>
            <ul>
              <li>
                <Link href="/about">The atelier</Link>
              </li>
              <li>
                <Link href="/#order">How to order</Link>
              </li>
            </ul>
          </div>
          <div>
            <h3>Get in touch</h3>
            <ul>
              {socials.map((c) => {
                const href = buildLink(c.platform, c.value);
                if (!href) return null;
                return (
                  <li key={c.id}>
                    <a href={href} target="_blank" rel="noopener noreferrer">
                      <SocialIcon platform={c.platform} />
                      {c.label || PLATFORMS[c.platform].label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
        <div className="ftr-mark" aria-hidden="true">
          <Wordmark title="" />
        </div>
        <div className="ftr-bar">
          <span>
            © {new Date().getFullYear()} {settings.brand} — {settings.tagline}
          </span>
          <span>
            {settings.city} <TehranClock />
          </span>
        </div>
      </div>
    </footer>
  );
}

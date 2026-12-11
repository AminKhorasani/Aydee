import Link from 'next/link';
import CollectionIndex from '@/components/CollectionIndex';
import Emphasis from '@/components/Emphasis';
import { Monogram } from '@/components/Logo';
import ProductCard from '@/components/ProductCard';
import SocialIcon from '@/components/SocialIcon';
import { getProductById, getSettings, listCategories, listProducts, listSocials } from '@/lib/data';
import { media, pad2, STATUS } from '@/lib/format';
import { buildLink, PLATFORMS } from '@/lib/social';

export default function HomePage() {
  const s = getSettings();
  const categories = listCategories();
  const featured = listProducts({ featured: true, limit: 8 });
  const picked = featured.length ? featured : listProducts({ limit: 8 });
  // Keep the grid to full rows of four so the last row never looks half-empty.
  const pieces = picked.length > 4 ? picked.slice(0, picked.length - (picked.length % 4)) : picked;
  const socials = listSocials().filter((c) => c.for_orders);

  const chosen = s.spotlight_id ? getProductById(Number(s.spotlight_id)) : undefined;
  const spotlight = chosen?.visible ? chosen : (picked[1] ?? picked[0]);

  return (
    <>
      <section className="hero">
        <div className="hero-text">
          {s.hero_eyebrow && <span className="eyebrow">{s.hero_eyebrow}</span>}
          <h1>
            <Emphasis text={s.hero_title} />
          </h1>
          {s.hero_text && <p>{s.hero_text}</p>}
          <Link href="/collection" className="btn">
            Explore the collection <span className="arrow">→</span>
          </Link>
        </div>
        <div className="hero-img">{s.hero_image && <img src={media(s.hero_image)} alt="" fetchPriority="high" />}</div>
      </section>

      <div className="trust">
        {[s.trust_1, s.trust_2, s.trust_3].filter(Boolean).map((t) => (
          <div key={t}>{t}</div>
        ))}
      </div>

      {categories.length > 0 && (
        <section className="sec wrap">
          <div className="sec-head">
            <div>
              <span className="eyebrow">The collections</span>
              <h2>
                Browse by <em>form</em>
              </h2>
            </div>
            <Link href="/collection" className="more">
              All pieces <span className="arrow">→</span>
            </Link>
          </div>
          <CollectionIndex
            items={categories.map((c) => ({ slug: c.slug, name: c.name, count: c.count, image: media(c.image) }))}
          />
        </section>
      )}

      {spotlight && (
        <section className="spot">
          <Link href={`/piece/${spotlight.slug}`} className="spot-img">
            {spotlight.images[0] && <img src={media(spotlight.images[0].path)} alt={spotlight.title} loading="lazy" />}
          </Link>
          <div className="spot-text">
            <span className="eyebrow">In the spotlight</span>
            <h2>{spotlight.title}</h2>
            <span className="sub">
              {[spotlight.category_name, STATUS[spotlight.status]].filter(Boolean).join(' — ')}
            </span>
            {spotlight.summary && <p>{spotlight.summary}</p>}
            <Link href={`/piece/${spotlight.slug}`} className="btn">
              Discover the piece <span className="arrow">→</span>
            </Link>
          </div>
        </section>
      )}

      {pieces.length > 0 && (
        <section className="sec wrap">
          <div className="sec-head">
            <div>
              <span className="eyebrow">Selected works</span>
              <h2>
                From the <em>bench</em>
              </h2>
            </div>
            <Link href="/collection" className="more">
              All pieces <span className="arrow">→</span>
            </Link>
          </div>
          <div className="grid">
            {pieces.map((p) => (
              <ProductCard key={p.id} piece={p} />
            ))}
          </div>
        </section>
      )}

      <section className="band">
        {s.band_image && <img src={media(s.band_image)} alt="" loading="lazy" />}
        <div className="band-in">
          <Monogram className="mark" />
          <h2>
            <Emphasis text={s.story_title} />
          </h2>
          <p>{s.story_text}</p>
          <Link href="/about" className="btn">
            The atelier <span className="arrow">→</span>
          </Link>
        </div>
      </section>

      <section className="sec wrap" id="order">
        <div className="sec-head">
          <div>
            <span className="eyebrow">By message, in person</span>
            <h2>
              <Emphasis text={s.order_title} />
            </h2>
          </div>
        </div>
        <div className="steps">
          {[s.order_step_1, s.order_step_2, s.order_step_3].filter(Boolean).map((text, i) => (
            <div className="step" key={i}>
              <div className="num">{pad2(i + 1)}</div>
              <p>{text}</p>
            </div>
          ))}
        </div>
        <div className="channels">
          {socials.map((c) => {
            const href = buildLink(c.platform, c.value);
            if (!href) return null;
            return (
              <a key={c.id} className="channel" href={href} target="_blank" rel="noopener noreferrer">
                <SocialIcon platform={c.platform} />
                {c.label || PLATFORMS[c.platform].label}
              </a>
            );
          })}
        </div>
      </section>
    </>
  );
}

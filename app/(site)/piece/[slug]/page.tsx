import type { Metadata } from 'next';
import { headers } from 'next/headers';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import OrderButtons from '@/components/OrderButtons';
import ProductCard from '@/components/ProductCard';
import { decodeSlug, getProductBySlug, getSettings, listProducts, listSocials } from '@/lib/data';
import { lines, media, paragraphs, STATUS } from '@/lib/format';
import { orderMessage } from '@/lib/social';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const piece = getProductBySlug(decodeSlug((await params).slug));
  if (!piece) return {};
  return {
    title: piece.title,
    description: piece.summary,
    openGraph: piece.images[0] ? { images: [media(piece.images[0].path)] } : undefined,
  };
}

function Section({ title, text, open = false }: { title: string; text: string; open?: boolean }) {
  const items = lines(text);
  if (!items.length) return null;
  return (
    <details open={open}>
      <summary>{title}</summary>
      <ul>
        {items.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ul>
    </details>
  );
}

export default async function PiecePage({ params }: Props) {
  const piece = getProductBySlug(decodeSlug((await params).slug));
  if (!piece) notFound();

  const s = getSettings();
  const h = await headers();
  const origin = s.site_url.replace(/\/$/, '') || `${h.get('x-forwarded-proto') ?? 'http'}://${h.get('host')}`;
  const message = orderMessage(s.message_template, piece.title, `${origin}/piece/${encodeURIComponent(piece.slug)}`);

  const channels = listSocials()
    .filter((c) => c.for_orders)
    .map(({ id, platform, label, value }) => ({ id, platform, label, value }));

  const related = (
    piece.category_id ? listProducts({ categoryId: piece.category_id, excludeId: piece.id, limit: 4 }) : []
  ).concat(listProducts({ excludeId: piece.id, limit: 8 }));
  const more = related.filter((p, i) => related.findIndex((q) => q.id === p.id) === i).slice(0, 4);

  return (
    <div className="wrap">
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span>/</span>
        <Link href="/collection">Collection</Link>
        {piece.category_slug && (
          <>
            <span>/</span>
            <Link href={`/collection/${piece.category_slug}`}>{piece.category_name}</Link>
          </>
        )}
      </nav>

      <article className="piece">
        <div className={`gallery${piece.images.length % 2 ? ' odd' : ''}`}>
          {piece.images.map((img, i) => (
            <a key={img.id} href={media(img.path)} target="_blank" rel="noopener noreferrer">
              <img src={media(img.path)} alt={`${piece.title}, view ${i + 1}`} loading={i < 2 ? 'eager' : 'lazy'} />
            </a>
          ))}
        </div>

        <div className="info">
          {piece.category_name && <span className="eyebrow">{piece.category_name}</span>}
          <h1>{piece.title}</h1>

          <div className="facts">
            <span className="price">{piece.price || 'Price on request'}</span>
            <span className={`status${piece.status === 'sold' ? ' sold' : ''}`}>{STATUS[piece.status] ?? piece.status}</span>
          </div>

          {piece.summary && <p className="summary">{piece.summary}</p>}
          {piece.description && (
            <div className="body">
              {paragraphs(piece.description).map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          )}

          <OrderButtons channels={channels} message={message} />

          <div className="acc">
            <Section title="Materials" text={piece.materials} open />
            <Section title="Size & dimensions" text={piece.dimensions} />
            <Section title="Care" text={piece.care || s.care_default} />
            <Section title="Ordering & delivery" text={s.order_note} />
          </div>
        </div>
      </article>

      {more.length > 0 && (
        <section className="sec">
          <div className="sec-head">
            <div>
              <span className="eyebrow">Pair it with</span>
              <h2>
                You may also <em>love</em>
              </h2>
            </div>
            <Link href="/collection" className="more">
              All pieces <span className="arrow">→</span>
            </Link>
          </div>
          <div className="grid">
            {more.map((p) => (
              <ProductCard key={p.id} piece={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

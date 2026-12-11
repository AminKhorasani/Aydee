import Link from 'next/link';
import type { Category, Product } from '@/lib/data';
import ProductCard from './ProductCard';

/** Shared body of "/collection" (all pieces) and "/collection/[slug]" (one category). */
export default function CollectionView({
  title,
  eyebrow,
  description,
  categories,
  activeSlug,
  pieces,
}: {
  title: string;
  eyebrow: string;
  description: string;
  categories: Category[];
  activeSlug: string | null;
  pieces: Product[];
}) {
  const total = categories.reduce((sum, c) => sum + c.count, 0);
  return (
    <div className="wrap" style={{ paddingBottom: 'clamp(72px, 10vw, 152px)' }}>
      <header className="page-head">
        <div>
          <span className="eyebrow">{eyebrow}</span>
          <h1>
            {title}
            <sup>({pieces.length})</sup>
          </h1>
        </div>
        {description && <p>{description}</p>}
      </header>

      <nav className="pills" aria-label="Collections">
        <Link href="/collection" className={`pill${activeSlug === null ? ' on' : ''}`}>
          All <small>{total}</small>
        </Link>
        {categories.map((c) => (
          <Link key={c.id} href={`/collection/${c.slug}`} className={`pill${activeSlug === c.slug ? ' on' : ''}`}>
            {c.name} <small>{c.count}</small>
          </Link>
        ))}
      </nav>

      {pieces.length ? (
        <div className="grid">
          {pieces.map((p, i) => (
            <ProductCard key={p.id} piece={p} eager={i < 4} />
          ))}
        </div>
      ) : (
        <p className="empty">There are no pieces in this collection yet.</p>
      )}
    </div>
  );
}

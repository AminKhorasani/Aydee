import Link from 'next/link';
import type { Product } from '@/lib/data';
import { BADGE, thumb } from '@/lib/format';

export default function ProductCard({ piece, eager = false }: { piece: Product; eager?: boolean }) {
  const [first, second] = piece.images;
  const badge = BADGE[piece.status];
  return (
    <Link href={`/piece/${piece.slug}`} className="card">
      <div className="frame">
        {badge && <span className={`badge${piece.status === 'sold' ? ' sold' : ''}`}>{badge}</span>}
        {first && <img src={thumb(first.path)} alt={piece.title} loading={eager ? 'eager' : 'lazy'} />}
        {second && <img className="alt" src={thumb(second.path)} alt="" loading="lazy" />}
      </div>
      <h3 className="title">{piece.title}</h3>
      <div className="meta">
        <span>{piece.category_name ?? 'Jewellery'}</span>
        {piece.price && <span className="price">{piece.price}</span>}
      </div>
    </Link>
  );
}

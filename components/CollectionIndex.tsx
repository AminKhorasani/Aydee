'use client';

import Link from 'next/link';
import { useState } from 'react';
import { pad2 } from '@/lib/format';

type Item = { slug: string; name: string; count: number; image: string };

/** Large typographic list of collections; hovering a row swaps the preview photo. */
export default function CollectionIndex({ items }: { items: Item[] }) {
  const [active, setActive] = useState(0);
  return (
    <div className="cindex">
      <div className="cindex-list">
        {items.map((c, i) => (
          <Link
            key={c.slug}
            href={`/collection/${c.slug}`}
            className={`cindex-row${i === active ? ' on' : ''}`}
            onMouseEnter={() => setActive(i)}
            onFocus={() => setActive(i)}
          >
            <span className="num">{pad2(i + 1)}</span>
            <span className="name">
              {c.name}
              <sup>({c.count})</sup>
            </span>
            <span className="arrow">→</span>
          </Link>
        ))}
      </div>
      <div className="cindex-view" aria-hidden="true">
        {items.map((c, i) => c.image && <img key={c.slug} src={c.image} alt="" className={i === active ? 'on' : ''} loading="lazy" />)}
      </div>
    </div>
  );
}

'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Wordmark } from './Logo';

type Item = { slug: string; name: string; count: number };

export default function MobileMenu({ categories, brand }: { categories: Item[]; brand: string }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  return (
    <>
      <button className="menu-btn" onClick={() => setOpen(true)} aria-expanded={open}>
        Menu
      </button>
      {open && (
        <div
          className="drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          onClick={(e) => {
            if ((e.target as HTMLElement).closest('a')) setOpen(false);
          }}
        >
          <div className="drawer-top">
            <span className="brand">
              <Wordmark title={brand} />
            </span>
            <button className="menu-btn" onClick={() => setOpen(false)}>
              Close
            </button>
          </div>
          <span className="eyebrow">Collections</span>
          <nav className="drawer-list">
            <Link href="/collection">All pieces</Link>
            {categories.map((c) => (
              <Link key={c.slug} href={`/collection/${c.slug}`}>
                {c.name}
                <small>{c.count}</small>
              </Link>
            ))}
          </nav>
          <nav className="drawer-links">
            <Link href="/about">The atelier</Link>
            <Link href="/#order">How to order</Link>
          </nav>
        </div>
      )}
    </>
  );
}

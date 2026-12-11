'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const LINKS = [
  { href: '/admin', label: 'داشبورد' },
  { href: '/admin/products', label: 'کارها' },
  { href: '/admin/categories', label: 'دسته‌بندی‌ها' },
  { href: '/admin/socials', label: 'راه‌های سفارش' },
  { href: '/admin/settings', label: 'تنظیمات سایت' },
];

export default function AdminNav() {
  const pathname = usePathname();
  return (
    <nav className="adm-nav">
      {LINKS.map((l) => {
        const active = l.href === '/admin' ? pathname === '/admin' : pathname.startsWith(l.href);
        return (
          <Link key={l.href} href={l.href} className={active ? 'on' : ''}>
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}

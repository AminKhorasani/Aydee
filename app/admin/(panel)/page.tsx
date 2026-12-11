import Link from 'next/link';
import { PageHead } from '@/components/admin/ui';
import { requireAdmin } from '@/lib/auth';
import { listCategories, listProducts, listSocials } from '@/lib/data';

export default async function Dashboard() {
  await requireAdmin();
  const pieces = listProducts({ includeHidden: true });
  const categories = listCategories({ includeHidden: true });
  const socials = listSocials({ includeInactive: true });

  const placeholders = socials.filter((c) => /^your_|^98912000000/.test(c.value));
  const samples = pieces.filter((p) => p.images.some((i) => i.path.startsWith('seed/')));
  const noPhoto = pieces.filter((p) => !p.images.length);

  const stats = [
    { href: '/admin/products', value: pieces.length, label: 'کار ثبت‌شده' },
    { href: '/admin/products', value: pieces.filter((p) => p.featured).length, label: 'کار برگزیده' },
    { href: '/admin/categories', value: categories.length, label: 'دسته‌بندی' },
    { href: '/admin/socials', value: socials.filter((c) => c.active).length, label: 'راه سفارش فعال' },
  ];

  return (
    <>
      <PageHead title="داشبورد">
        <Link href="/admin/products/new" className="adm-btn primary">
          افزودن کار جدید
        </Link>
      </PageHead>

      <div className="adm-stats">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="adm-stat">
            <b>{s.value}</b>
            <span>{s.label}</span>
          </Link>
        ))}
      </div>

      {(placeholders.length > 0 || samples.length > 0 || noPhoto.length > 0) && (
        <div className="adm-card">
          <h2>کارهایی که مانده</h2>
          <ul className="adm-list">
            {placeholders.length > 0 && (
              <li>
                {placeholders.length} راه سفارش هنوز نشانیِ نمونه دارد و به جایی وصل نیست.{' '}
                <Link href="/admin/socials"><u>نام کاربری و شماره‌های خودتان را وارد کنید</u></Link>
              </li>
            )}
            {samples.length > 0 && (
              <li>
                {samples.length} کار، نمونهٔ آزمایشی با عکس استوک (نه کار خودتان) است.{' '}
                <Link href="/admin/products"><u>آن‌ها را با کارهای خودتان جایگزین یا حذف کنید</u></Link>
              </li>
            )}
            {noPhoto.length > 0 && <li>{noPhoto.length} کار هنوز عکس ندارد.</li>}
          </ul>
        </div>
      )}

      <div className="adm-card">
        <h2>راهنمای سریع</h2>
        <ul className="adm-list">
          <li><b>کارها:</b> هر جواهر یک «کار» است؛ عکس، دسته، وضعیت و توضیحش را آن‌جا می‌گذارید.</li>
          <li><b>دسته‌بندی‌ها:</b> منوی سایت و فیلترهای صفحهٔ کارها از روی دسته‌ها ساخته می‌شود.</li>
          <li><b>راه‌های سفارش:</b> تلگرام، واتساپ، بله و… که دکمه‌های سفارش هر کار به آن‌ها وصل می‌شود.</li>
          <li><b>تنظیمات سایت:</b> نام برند، متن‌ها و عکس صفحهٔ اول، صفحهٔ درباره و رمز عبور.</li>
        </ul>
      </div>
    </>
  );
}

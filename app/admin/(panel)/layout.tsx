import Link from 'next/link';
import AdminNav from '@/components/admin/AdminNav';
import { requireAdmin } from '@/lib/auth';
import { getSettings } from '@/lib/data';
import { Wordmark } from '@/components/Logo';
import { logoutAction } from '../actions';

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const s = getSettings();
  return (
    <div className="adm" dir="rtl" lang="fa">
      <aside className="adm-side">
        <div className="adm-logo">
          <Wordmark title={s.brand} />
          <small>پنل مدیریت</small>
        </div>
        <AdminNav />
        <div className="adm-side-foot">
          <Link href="/" target="_blank">
            دیدن سایت ↗
          </Link>
          <form action={logoutAction}>
            <button>خروج</button>
          </form>
        </div>
      </aside>
      <div className="adm-main">{children}</div>
    </div>
  );
}

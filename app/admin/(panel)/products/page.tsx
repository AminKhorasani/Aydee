import Link from 'next/link';
import ConfirmSubmit from '@/components/admin/ConfirmSubmit';
import { Flash, PageHead } from '@/components/admin/ui';
import { requireAdmin } from '@/lib/auth';
import { listProducts } from '@/lib/data';
import { thumb } from '@/lib/format';
import { STATUS_FA } from '@/components/admin/ui';
import { deleteProductAction, toggleProductAction } from '../../actions';

export default async function ProductsPage({ searchParams }: { searchParams: Promise<{ ok?: string }> }) {
  await requireAdmin();
  const { ok } = await searchParams;
  const pieces = listProducts({ includeHidden: true });

  return (
    <>
      <PageHead title="کارها">
        <Link href="/admin/products/new" className="adm-btn primary">
          افزودن کار جدید
        </Link>
      </PageHead>
      <Flash code={ok} />

      {pieces.length === 0 ? (
        <div className="adm-card">
          <p className="adm-muted">هنوز کاری ثبت نشده است. با «افزودن کار جدید» شروع کنید.</p>
        </div>
      ) : (
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th></th>
                <th>عنوان</th>
                <th>دسته</th>
                <th>وضعیت</th>
                <th>برگزیده</th>
                <th>نمایش</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {pieces.map((p) => (
                <tr key={p.id}>
                  <td style={{ width: 60 }}>
                    {p.images[0] ? <img className="thumb" src={thumb(p.images[0].path)} alt="" /> : <div className="thumb" />}
                  </td>
                  <td className="name">
                    <Link href={`/admin/products/${p.id}`}>{p.title}</Link>
                    <small dir="ltr">/{p.slug}</small>
                  </td>
                  <td>{p.category_name ?? <span className="adm-muted">—</span>}</td>
                  <td>
                    <span className="adm-tag">{STATUS_FA[p.status] ?? p.status}</span>
                  </td>
                  {(['featured', 'visible'] as const).map((field) => (
                    <td key={field}>
                      <form action={toggleProductAction}>
                        <input type="hidden" name="id" value={p.id} />
                        <input type="hidden" name="field" value={field} />
                        <button className={`adm-toggle${p[field] ? ' on' : ''}`}>
                          {field === 'featured' ? (p.featured ? 'برگزیده' : 'عادی') : p.visible ? 'نمایش' : 'پنهان'}
                        </button>
                      </form>
                    </td>
                  ))}
                  <td>
                    <div className="adm-row-actions">
                      <Link href={`/piece/${p.slug}`} target="_blank" className="adm-btn small">
                        دیدن
                      </Link>
                      <Link href={`/admin/products/${p.id}`} className="adm-btn small">
                        ویرایش
                      </Link>
                      <form action={deleteProductAction}>
                        <input type="hidden" name="id" value={p.id} />
                        <ConfirmSubmit message={`«${p.title}» و عکس‌هایش حذف شود؟`}>حذف</ConfirmSubmit>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

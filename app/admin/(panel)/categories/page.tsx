import Link from 'next/link';
import CategoryForm from '@/components/admin/CategoryForm';
import ConfirmSubmit from '@/components/admin/ConfirmSubmit';
import { Flash, PageHead } from '@/components/admin/ui';
import { requireAdmin } from '@/lib/auth';
import { listCategories } from '@/lib/data';
import { thumb } from '@/lib/format';
import { deleteCategoryAction } from '../../actions';

export default async function CategoriesPage({ searchParams }: { searchParams: Promise<{ ok?: string }> }) {
  await requireAdmin();
  const { ok } = await searchParams;
  const categories = listCategories({ includeHidden: true });

  return (
    <>
      <PageHead title="دسته‌بندی‌ها" />
      <Flash code={ok} />
      <div className="adm-split">
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th></th>
                <th>نام</th>
                <th>تعداد کار</th>
                <th>ترتیب</th>
                <th>نمایش</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {categories.map((c) => (
                <tr key={c.id}>
                  <td style={{ width: 60 }}>
                    {c.image ? <img className="thumb" src={thumb(c.image)} alt="" /> : <div className="thumb" />}
                  </td>
                  <td className="name">
                    <Link href={`/admin/categories/${c.id}`}>{c.name}</Link>
                    <small dir="ltr">/{c.slug}</small>
                  </td>
                  <td>{c.count}</td>
                  <td>{c.sort_order}</td>
                  <td>
                    <span className="adm-tag">{c.visible ? 'نمایش' : 'پنهان'}</span>
                  </td>
                  <td>
                    <div className="adm-row-actions">
                      <Link href={`/admin/categories/${c.id}`} className="adm-btn small">
                        ویرایش
                      </Link>
                      <form action={deleteCategoryAction}>
                        <input type="hidden" name="id" value={c.id} />
                        <ConfirmSubmit message={`دستهٔ «${c.name}» حذف شود؟ کارهای این دسته حذف نمی‌شوند و «بدون دسته» می‌مانند.`}>
                          حذف
                        </ConfirmSubmit>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
              {categories.length === 0 && (
                <tr>
                  <td colSpan={6} className="adm-muted">
                    هنوز دسته‌ای ساخته نشده است.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <CategoryForm />
      </div>
    </>
  );
}

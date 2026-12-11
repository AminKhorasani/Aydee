import Link from 'next/link';
import { saveCategoryAction } from '@/app/admin/actions';
import type { Category } from '@/lib/data';
import { thumb } from '@/lib/format';
import ActionForm from './ActionForm';
import { Check, Field } from './ui';

export default function CategoryForm({ category }: { category?: Category }) {
  return (
    <ActionForm
      action={saveCategoryAction}
      className="adm-card"
      submitLabel={category ? 'ذخیرهٔ تغییرات' : 'افزودن دسته'}
      extra={
        category && (
          <Link href="/admin/categories" className="adm-btn">
            انصراف
          </Link>
        )
      }
    >
      <h2>{category ? 'مشخصات دسته' : 'دستهٔ جدید'}</h2>
      <input type="hidden" name="id" value={category?.id ?? ''} />
      <div className="adm-grid" style={category ? undefined : { gridTemplateColumns: '1fr' }}>
        <Field label="نام دسته *">
          <input name="name" defaultValue={category?.name} required />
        </Field>
        <Field label="توضیح کوتاه" wide>
          <textarea name="description" rows={2} defaultValue={category?.description} />
        </Field>
        <Field label="نشانی صفحه (slug)" hint="اگر خالی بماند از روی نام ساخته می‌شود.">
          <input name="slug" defaultValue={category?.slug} dir="ltr" />
        </Field>
        <Field label="ترتیب نمایش" hint="عدد کوچک‌تر زودتر می‌آید.">
          <input name="sort_order" type="number" defaultValue={category?.sort_order ?? 0} dir="ltr" />
        </Field>
        <Field label="عکس کاور" hint="اختیاری؛ اگر نگذارید، عکس اولین کارِ این دسته استفاده می‌شود." wide>
          {category?.cover_image && <img className="adm-preview" src={thumb(category.cover_image)} alt="" />}
          <input type="file" name="cover_file" accept="image/jpeg,image/png,image/webp" />
        </Field>
        <div className="adm-field wide">
          {category?.cover_image && <Check name="cover_remove" label="عکس کاور فعلی حذف شود" />}
          <Check name="visible" label="در سایت نمایش داده شود" defaultChecked={category ? !!category.visible : true} />
        </div>
      </div>
    </ActionForm>
  );
}

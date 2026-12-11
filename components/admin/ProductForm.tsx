import Link from 'next/link';
import { saveProductAction } from '@/app/admin/actions';
import type { Category, Product } from '@/lib/data';
import { thumb } from '@/lib/format';
import ActionForm from './ActionForm';
import ImageManager from './ImageManager';
import { Check, Field, STATUS_FA } from './ui';

export default function ProductForm({ piece, categories }: { piece?: Product; categories: Category[] }) {
  return (
    <ActionForm
      action={saveProductAction}
      className="adm-card"
      submitLabel={piece ? 'ذخیرهٔ تغییرات' : 'افزودن کار'}
      extra={
        <Link href="/admin/products" className="adm-btn">
          انصراف
        </Link>
      }
    >
      <input type="hidden" name="id" value={piece?.id ?? ''} />

      <h2>عکس‌ها</h2>
      <ImageManager existing={(piece?.images ?? []).map((i) => ({ id: i.id, url: thumb(i.path) }))} />

      <h2>مشخصات</h2>
      <div className="adm-grid">
        <Field label="عنوان کار *">
          <input name="title" defaultValue={piece?.title} required />
        </Field>
        <Field label="دسته‌بندی">
          <select name="category_id" defaultValue={piece?.category_id ?? ''}>
            <option value="">بدون دسته</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="وضعیت">
          <select name="status" defaultValue={piece?.status ?? 'available'}>
            {Object.entries(STATUS_FA).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="قیمت" hint="اختیاری و متن آزاد؛ مثل «48,000,000 IRR». اگر خالی بماند، در صفحهٔ کار «Price on request» نوشته می‌شود.">
          <input name="price" defaultValue={piece?.price} />
        </Field>
        <Field label="نشانی صفحه (slug)" hint="اگر خالی بماند از روی عنوان ساخته می‌شود.">
          <input name="slug" defaultValue={piece?.slug} dir="ltr" />
        </Field>
        <Field label="توضیح کوتاه" hint="یک جمله که زیر عنوان می‌آید." wide>
          <input name="summary" defaultValue={piece?.summary} />
        </Field>
        <Field label="داستان / توضیح کامل" hint="برای پاراگراف جدید یک خط خالی بگذارید." wide>
          <textarea name="description" rows={5} defaultValue={piece?.description} />
        </Field>
        <Field label="جنس و متریال" hint="هر مورد در یک خط.">
          <textarea name="materials" rows={4} defaultValue={piece?.materials} />
        </Field>
        <Field label="ابعاد و سایز" hint="هر مورد در یک خط.">
          <textarea name="dimensions" rows={4} defaultValue={piece?.dimensions} />
        </Field>
        <Field label="نگهداری" hint="اگر خالی بماند، متن پیش‌فرضِ «تنظیمات سایت» نمایش داده می‌شود." wide>
          <textarea name="care" rows={3} defaultValue={piece?.care} />
        </Field>
        <Field label="ترتیب نمایش" hint="عدد کوچک‌تر زودتر می‌آید.">
          <input name="sort_order" type="number" defaultValue={piece?.sort_order ?? 0} dir="ltr" />
        </Field>
        <div className="adm-field">
          <span>نمایش</span>
          <Check name="visible" label="در سایت نمایش داده شود" defaultChecked={piece ? !!piece.visible : true} />
          <Check name="featured" label="جزو «کارهای برگزیده» در صفحهٔ اول" defaultChecked={!!piece?.featured} />
        </div>
      </div>
    </ActionForm>
  );
}

import ProductForm from '@/components/admin/ProductForm';
import { PageHead } from '@/components/admin/ui';
import { requireAdmin } from '@/lib/auth';
import { listCategories } from '@/lib/data';

export default async function NewProductPage() {
  await requireAdmin();
  return (
    <>
      <PageHead title="افزودن کار جدید" />
      <ProductForm categories={listCategories({ includeHidden: true })} />
    </>
  );
}

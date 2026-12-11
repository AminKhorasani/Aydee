import { notFound } from 'next/navigation';
import CategoryForm from '@/components/admin/CategoryForm';
import { PageHead } from '@/components/admin/ui';
import { requireAdmin } from '@/lib/auth';
import { listCategories } from '@/lib/data';

export default async function EditCategoryPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const id = Number((await params).id);
  const category = listCategories({ includeHidden: true }).find((c) => c.id === id);
  if (!category) notFound();
  return (
    <>
      <PageHead title={`ویرایش دستهٔ «${category.name}»`} />
      <CategoryForm category={category} />
    </>
  );
}

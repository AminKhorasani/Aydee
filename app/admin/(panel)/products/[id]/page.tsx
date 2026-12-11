import Link from 'next/link';
import { notFound } from 'next/navigation';
import ProductForm from '@/components/admin/ProductForm';
import { PageHead } from '@/components/admin/ui';
import { requireAdmin } from '@/lib/auth';
import { getProductById, listCategories } from '@/lib/data';

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const piece = getProductById(Number((await params).id));
  if (!piece) notFound();
  return (
    <>
      <PageHead title={`ویرایش «${piece.title}»`}>
        <Link href={`/piece/${piece.slug}`} target="_blank" className="adm-btn">
          دیدن در سایت ↗
        </Link>
      </PageHead>
      <ProductForm piece={piece} categories={listCategories({ includeHidden: true })} />
    </>
  );
}

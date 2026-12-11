import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import CollectionView from '@/components/CollectionView';
import { decodeSlug, getCategoryBySlug, listCategories, listProducts } from '@/lib/data';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const category = getCategoryBySlug(decodeSlug((await params).slug));
  return category ? { title: category.name, description: category.description } : {};
}

export default async function CategoryPage({ params }: Props) {
  const category = getCategoryBySlug(decodeSlug((await params).slug));
  if (!category) notFound();
  return (
    <CollectionView
      title={category.name}
      eyebrow="Collection"
      description={category.description}
      categories={listCategories()}
      activeSlug={category.slug}
      pieces={listProducts({ categoryId: category.id })}
    />
  );
}

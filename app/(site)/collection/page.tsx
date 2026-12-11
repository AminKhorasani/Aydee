import CollectionView from '@/components/CollectionView';
import { listCategories, listProducts } from '@/lib/data';

export const metadata = { title: 'All pieces' };

export default function AllPiecesPage() {
  return (
    <CollectionView
      title="All pieces"
      eyebrow="The collection"
      description="Everything made at the bench so far. Select a piece to see it in detail and to order."
      categories={listCategories()}
      activeSlug={null}
      pieces={listProducts()}
    />
  );
}

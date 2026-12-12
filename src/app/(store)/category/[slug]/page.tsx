import type { Metadata } from 'next';
import { Suspense } from 'react';
import { categoryMetadata } from '@/features/catalog/catalog-metadata';
import { CategorySection } from '@/features/catalog/catalog-section';
import { CatalogSkeleton } from '@/features/catalog/catalog-skeletons';

type CategoryPageProps = PageProps<'/category/[slug]'>;

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  return categoryMetadata(slug);
}

async function CategoryContent({ params }: Pick<CategoryPageProps, 'params'>) {
  const { slug } = await params;
  return <CategorySection slug={slug} />;
}

export default function CategoryPage({ params }: CategoryPageProps) {
  return (
    <Suspense fallback={<CatalogSkeleton />}>
      <CategoryContent params={params} />
    </Suspense>
  );
}

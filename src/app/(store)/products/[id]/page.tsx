import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { getCategories, getProduct } from '@/features/catalog/catalog-data';
import { productMetadata } from '@/features/catalog/catalog-metadata';
import { ProductDetail } from '@/features/catalog/product-detail';
import { ProductDetailSkeleton } from '@/features/catalog/catalog-skeletons';

type ProductPageProps = PageProps<'/products/[id]'>;

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { id } = await params;
  return productMetadata(id);
}

async function ProductContent({ params }: Pick<ProductPageProps, 'params'>) {
  const { id } = await params;
  const [product, categories] = await Promise.all([getProduct(id), getCategories()]);
  if (!product) {
    notFound();
  }
  const category = categories.find((item) => item.id === product.categoryId) ?? null;
  return <ProductDetail product={product} category={category} />;
}

export default function ProductPage({ params }: ProductPageProps) {
  return (
    <Suspense fallback={<ProductDetailSkeleton />}>
      <ProductContent params={params} />
    </Suspense>
  );
}

import type { Metadata } from 'next';
import { connection } from 'next/server';
import { Suspense } from 'react';
import { ProductDetail } from '@/features/catalog/product-detail';
import { Skeleton } from '@/components/ui/skeleton';
import { excerpt, toPlainText } from '@/lib/utils/html';

interface ProductSummary {
  name: string;
  description: string;
}

async function fetchProduct(id: string): Promise<ProductSummary | null> {
  const base =
    process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000/api/v1';
  try {
    const response = await fetch(`${base}/products/${encodeURIComponent(id)}`, {
      next: { revalidate: 300 },
    });
    if (!response.ok) {
      return null;
    }
    return (await response.json()) as ProductSummary;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: PageProps<'/products/[id]'>): Promise<Metadata> {
  const { id } = await params;
  const product = await fetchProduct(id);
  if (!product) {
    return { title: 'Товар' };
  }
  const description = excerpt(toPlainText(product.description), 160);
  return {
    title: product.name,
    description,
    openGraph: { title: product.name, description },
  };
}

function ProductDetailFallback() {
  return (
    <div className="flex flex-col gap-6">
      <Skeleton className="h-4 w-64" />
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
        <Skeleton className="aspect-square w-full rounded-xl" />
        <div className="flex flex-col gap-4">
          <Skeleton className="h-9 w-3/4" />
          <Skeleton className="h-8 w-28" />
          <Skeleton className="h-12 w-full" />
        </div>
      </div>
    </div>
  );
}

async function Connection() {
  await connection();
  return null;
}

function DynamicMarker() {
  return (
    <Suspense>
      <Connection />
    </Suspense>
  );
}

export default function ProductPage() {
  return (
    <>
      <Suspense fallback={<ProductDetailFallback />}>
        <ProductDetail />
      </Suspense>
      <DynamicMarker />
    </>
  );
}

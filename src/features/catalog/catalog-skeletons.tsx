import type { ReactNode } from 'react';
import { ProductCardGridSkeleton, Skeleton } from '@/components/ui/skeleton';

export function CatalogSkeleton({ withHero = false }: { withHero?: boolean }): ReactNode {
  return (
    <section className="flex flex-col gap-6">
      {withHero ? <Skeleton className="h-44 w-full rounded-2xl sm:h-56" /> : null}
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-10 w-full" />
      <ProductCardGridSkeleton count={6} />
    </section>
  );
}

export function ProductDetailSkeleton(): ReactNode {
  return (
    <div className="flex flex-col gap-6">
      <Skeleton className="h-4 w-64" />
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
        <Skeleton className="aspect-square w-full rounded-xl" />
        <div className="flex flex-col gap-4">
          <Skeleton className="h-9 w-3/4" />
          <Skeleton className="h-8 w-28" />
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-12 w-full" />
        </div>
      </div>
    </div>
  );
}

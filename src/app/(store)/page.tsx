import { Suspense } from 'react';
import { AllProductsSection } from '@/features/catalog/catalog-section';
import { CatalogSkeleton } from '@/features/catalog/catalog-skeletons';

export default function HomePage() {
  return (
    <Suspense fallback={<CatalogSkeleton withHero />}>
      <AllProductsSection />
    </Suspense>
  );
}

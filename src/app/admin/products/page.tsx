import { Suspense } from 'react';
import { AdminProducts, AdminProductsSkeleton } from '@/features/admin/admin-products';

export default function AdminProductsPage() {
  return (
    <>
      <h1 className="mb-6 text-2xl font-semibold">Товари</h1>
      <Suspense fallback={<AdminProductsSkeleton />}>
        <AdminProducts />
      </Suspense>
    </>
  );
}

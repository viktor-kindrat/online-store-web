import { Suspense } from 'react';
import { AdminInventory, AdminInventorySkeleton } from '@/features/admin/admin-inventory';

export default function AdminInventoryPage() {
  return (
    <>
      <h1 className="mb-6 text-2xl font-semibold">Склад</h1>
      <Suspense fallback={<AdminInventorySkeleton />}>
        <AdminInventory />
      </Suspense>
    </>
  );
}

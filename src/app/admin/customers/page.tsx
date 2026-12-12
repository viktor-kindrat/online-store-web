import { Suspense } from 'react';
import { AdminCustomers, AdminCustomersSkeleton } from '@/features/admin/customers/admin-customers';

export default function AdminCustomersPage() {
  return (
    <>
      <h1 className="mb-6 text-2xl font-semibold">Покупці</h1>
      <Suspense fallback={<AdminCustomersSkeleton />}>
        <AdminCustomers />
      </Suspense>
    </>
  );
}

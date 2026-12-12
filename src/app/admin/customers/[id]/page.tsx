import { Suspense } from 'react';
import {
  CustomerProfile,
  CustomerProfileSkeleton,
} from '@/features/admin/customers/customer-profile';

async function CustomerProfileContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CustomerProfile customerId={id} />;
}

export default function AdminCustomerPage({ params }: PageProps<'/admin/customers/[id]'>) {
  return (
    <>
      <h1 className="mb-6 text-2xl font-semibold">Покупець</h1>
      <Suspense fallback={<CustomerProfileSkeleton />}>
        <CustomerProfileContent params={params} />
      </Suspense>
    </>
  );
}

import { Suspense } from 'react';
import { AdminReports, AdminReportsSkeleton } from '@/features/admin/admin-reports';

export default function AdminReportsPage() {
  return (
    <>
      <h1 className="mb-6 text-2xl font-semibold">Звіти</h1>
      <Suspense fallback={<AdminReportsSkeleton />}>
        <AdminReports />
      </Suspense>
    </>
  );
}

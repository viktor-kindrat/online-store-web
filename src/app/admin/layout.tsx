import { Suspense, type ReactNode } from 'react';
import { AdminSidebar, AdminSidebarSkeleton } from '@/features/admin/admin-sidebar';

export default function AdminLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <div className="flex flex-col gap-8 sm:flex-row">
      <Suspense fallback={<AdminSidebarSkeleton />}>
        <AdminSidebar />
      </Suspense>
      <div className="flex-1">{children}</div>
    </div>
  );
}

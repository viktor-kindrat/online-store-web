import { Suspense, type ReactNode } from 'react';
import { AdminSidebar } from '@/features/admin/admin-sidebar';
import { Skeleton } from '@/components/ui/skeleton';

function AdminSidebarFallback() {
  return (
    <aside className="flex w-full shrink-0 flex-col gap-2 sm:w-44">
      <Skeleton className="mb-1 h-4 w-16" />
      {Array.from({ length: 6 }, (_, index) => (
        <Skeleton key={index} className="h-4 w-28" />
      ))}
    </aside>
  );
}

export default function AdminLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <div className="flex flex-col gap-8 sm:flex-row">
      <Suspense fallback={<AdminSidebarFallback />}>
        <AdminSidebar />
      </Suspense>
      <div className="flex-1">{children}</div>
    </div>
  );
}

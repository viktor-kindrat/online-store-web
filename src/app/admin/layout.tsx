import type { ReactNode } from 'react';
import { AdminSidebar } from '@/features/admin/admin-sidebar';

export default function AdminLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <div className="flex flex-col gap-8 sm:flex-row">
      <AdminSidebar />
      <div className="flex-1">{children}</div>
    </div>
  );
}

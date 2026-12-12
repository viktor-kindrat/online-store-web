'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useSession } from '@/features/auth/session';
import { Skeleton } from '@/components/ui/skeleton';

const ADMIN_LINKS = [
  { href: '/admin/products', label: 'Товари' },
  { href: '/admin/categories', label: 'Категорії' },
  { href: '/admin/inventory', label: 'Склад' },
  { href: '/admin/orders', label: 'Замовлення' },
  { href: '/admin/customers', label: 'Покупці' },
  { href: '/admin/promotions', label: 'Промокоди' },
  { href: '/admin/delivery', label: 'Доставка' },
  { href: '/admin/reports', label: 'Звіти' },
];

export function AdminSidebarSkeleton() {
  return (
    <aside className="flex w-full shrink-0 flex-col gap-2 sm:w-44">
      <Skeleton className="mb-1 h-4 w-16" />
      {ADMIN_LINKS.map((link) => (
        <Skeleton key={link.href} className="h-4 w-28" />
      ))}
    </aside>
  );
}

export function AdminSidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, loading } = useSession();

  useEffect(() => {
    if (!loading && (!user || user.role !== 'ADMIN')) {
      router.replace('/');
    }
  }, [loading, user, router]);

  if (loading) {
    return <AdminSidebarSkeleton />;
  }

  if (!user || user.role !== 'ADMIN') {
    return null;
  }

  return (
    <aside className="w-full shrink-0 sm:w-44">
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted">
        Керування
      </h2>
      <nav className="flex flex-wrap gap-1 text-sm sm:flex-col">
        {ADMIN_LINKS.map((link) => {
          const active =
            pathname === link.href || pathname.startsWith(`${link.href}/`);
          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={active ? 'page' : undefined}
              className={`rounded-control px-2.5 py-1.5 transition-colors ${
                active
                  ? 'bg-surface-muted font-medium text-foreground'
                  : 'text-muted hover:bg-surface-muted hover:text-foreground'
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}

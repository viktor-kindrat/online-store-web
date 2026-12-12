'use client';

import { ArrowLeft, CalendarDays, Mail, Phone, User } from 'lucide-react';
import Link from 'next/link';
import { LoadFailed } from '@/components/feedback/load-failed';
import { Pagination } from '@/components/ui/pagination';
import { Skeleton } from '@/components/ui/skeleton';
import { buttonClasses } from '@/components/ui/button';
import { ApiError } from '@/lib/api/client';
import type { AdminOrderList, CustomerDetailsView } from '@/lib/api/types';
import { useApiResource } from '@/lib/hooks/use-api-resource';
import { useClampedPage, useListParams } from '@/lib/hooks/use-list-params';
import { errorMessage } from '@/lib/utils/errors';
import {
  AdminOrdersSkeleton,
  AdminOrdersTable,
  adminOrdersPath,
  useOrderStatusChange,
} from '../admin-orders';
import { customerFullName, formatRegisteredAt } from './customer-format';
import { EmailVerifiedBadge } from './email-verified-badge';

function BackToCustomers() {
  return (
    <Link
      href="/admin/customers"
      className="inline-flex w-fit items-center gap-1.5 text-sm text-muted hover:text-foreground"
    >
      <ArrowLeft className="size-4" aria-hidden />
      Усі покупці
    </Link>
  );
}

function CustomerSummary({ customer }: { customer: CustomerDetailsView }) {
  const name = customerFullName(customer);
  return (
    <section className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-5 shadow-[var(--shadow-1)]">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-xl font-semibold tracking-tight">{name ?? customer.email}</h2>
        <EmailVerifiedBadge verified={customer.emailVerified} />
      </div>
      <ul className="grid gap-2 text-sm sm:grid-cols-2">
        <li className="flex items-center gap-2">
          <User className="size-4 shrink-0 text-muted" aria-hidden />
          <span className={name ? '' : 'text-muted'}>{name ?? "Ім'я не вказано"}</span>
        </li>
        <li className="flex items-center gap-2">
          <Mail className="size-4 shrink-0 text-muted" aria-hidden />
          <a href={`mailto:${customer.email}`} className="truncate hover:underline">
            {customer.email}
          </a>
        </li>
        <li className="flex items-center gap-2">
          <Phone className="size-4 shrink-0 text-muted" aria-hidden />
          {customer.phone ? (
            <a href={`tel:${customer.phone}`} className="tabular-nums hover:underline">
              {customer.phone}
            </a>
          ) : (
            <span className="text-muted">Телефон не вказано</span>
          )}
        </li>
        <li className="flex items-center gap-2">
          <CalendarDays className="size-4 shrink-0 text-muted" aria-hidden />
          <span>Зареєстровано {formatRegisteredAt(customer)}</span>
        </li>
      </ul>
    </section>
  );
}

export function CustomerProfileSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 rounded-xl border border-border p-5">
        <Skeleton className="h-6 w-56" />
        <div className="grid gap-2 sm:grid-cols-2">
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} className="h-4 w-44" />
          ))}
        </div>
      </div>
      <AdminOrdersSkeleton />
    </div>
  );
}

function CustomerOrders({ customerId }: { customerId: string }) {
  const { page, update } = useListParams();
  const orders = useApiResource<AdminOrderList>(adminOrdersPath({ page, customerId }));
  useClampedPage(orders.data, update);
  const changeStatus = useOrderStatusChange(orders.reload);

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-lg font-semibold">
          Замовлення
          {orders.data ? (
            <span className="ml-2 text-base font-normal text-muted tabular-nums">
              {orders.data.total}
            </span>
          ) : null}
        </h2>
        <Link
          href={`/admin/orders?customerId=${customerId}`}
          className={buttonClasses({ variant: 'outline', size: 'sm' })}
        >
          Відкрити в замовленнях
        </Link>
      </div>
      {orders.data === null ? (
        orders.loading ? (
          <AdminOrdersSkeleton />
        ) : (
          <LoadFailed
            message={errorMessage(orders.error, 'Не вдалося завантажити замовлення')}
            onRetry={orders.reload}
          />
        )
      ) : orders.data.total === 0 ? (
        <p className="text-muted">Цей покупець ще нічого не замовляв.</p>
      ) : (
        <>
          <AdminOrdersTable
            orders={orders.data.items}
            onStatusChange={(orderId, status) => void changeStatus(orderId, status)}
          />
          <Pagination
            page={orders.data.page}
            totalPages={orders.data.totalPages}
            disabled={orders.loading}
            onPageChange={(next) => update({ page: next })}
          />
        </>
      )}
    </section>
  );
}

export function CustomerProfile({ customerId }: { customerId: string }) {
  const customer = useApiResource<CustomerDetailsView>(
    `/admin/customers/${encodeURIComponent(customerId)}`,
  );
  const missing =
    customer.error instanceof ApiError &&
    (customer.error.status === 404 || customer.error.status === 400);

  if (customer.data === null) {
    return (
      <div className="flex flex-col gap-6">
        <BackToCustomers />
        {customer.loading ? (
          <CustomerProfileSkeleton />
        ) : missing ? (
          <p className="text-muted">Покупця не знайдено.</p>
        ) : (
          <LoadFailed
            message={errorMessage(customer.error, 'Не вдалося завантажити покупця')}
            onRetry={customer.reload}
          />
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <BackToCustomers />
      <CustomerSummary customer={customer.data} />
      <CustomerOrders customerId={customerId} />
    </div>
  );
}

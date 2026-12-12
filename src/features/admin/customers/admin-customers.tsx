'use client';

import Link from 'next/link';
import { useCallback } from 'react';
import { LoadFailed } from '@/components/feedback/load-failed';
import { Pagination } from '@/components/ui/pagination';
import { SearchInput } from '@/components/ui/search-input';
import { Table, TableSkeleton, Tbody, Td, Th, Thead, Tr } from '@/components/ui/table';
import type { CustomerList } from '@/lib/api/types';
import { useApiResource } from '@/lib/hooks/use-api-resource';
import { useClampedPage, useListParams } from '@/lib/hooks/use-list-params';
import { errorMessage } from '@/lib/utils/errors';
import { customerFullName, formatRegisteredAt } from './customer-format';
import { EmailVerifiedBadge } from './email-verified-badge';

const CUSTOMERS_PAGE_SIZE = 20;
const SEARCH_PARAM = 'search';

function customersPath(page: number, search: string): string {
  const query = new URLSearchParams({ page: String(page), limit: String(CUSTOMERS_PAGE_SIZE) });
  if (search) {
    query.set(SEARCH_PARAM, search);
  }
  return `/admin/customers?${query.toString()}`;
}

export function AdminCustomersSkeleton() {
  return (
    <TableSkeleton
      rows={8}
      columns={[
        { header: 'Пошта', cell: 'h-4 w-52' },
        { header: "Ім'я", cell: 'h-4 w-32' },
        { header: 'Телефон', cell: 'h-4 w-28' },
        { header: 'Статус пошти', cell: 'h-5 w-24 rounded-full' },
        { header: 'Зареєстровано', align: 'right', cell: 'h-4 w-24' },
      ]}
    />
  );
}

export function AdminCustomers() {
  const { page, value, update } = useListParams();
  const search = value(SEARCH_PARAM);
  const customers = useApiResource<CustomerList>(customersPath(page, search));
  useClampedPage(customers.data, update);
  const onSearch = useCallback(
    (next: string) => update({ [SEARCH_PARAM]: next || null }),
    [update],
  );

  return (
    <section className="flex flex-col gap-4">
      <SearchInput
        value={search}
        onSearch={onSearch}
        placeholder="Пошук за поштою"
        ariaLabel="Пошук покупців за поштою"
        className="max-w-sm"
      />
      {customers.data === null ? (
        customers.loading ? (
          <AdminCustomersSkeleton />
        ) : (
          <LoadFailed
            message={errorMessage(customers.error, 'Не вдалося завантажити покупців')}
            onRetry={customers.reload}
          />
        )
      ) : customers.data.total === 0 ? (
        <p className="text-muted">
          {search ? `Покупців з поштою «${search}» не знайдено.` : 'Покупців ще немає.'}
        </p>
      ) : (
        <>
          <p className="text-sm text-muted tabular-nums" aria-live="polite">
            Знайдено: {customers.data.total}
          </p>
          <Table>
            <Thead>
              <Tr>
                <Th>Пошта</Th>
                <Th>Ім&apos;я</Th>
                <Th>Телефон</Th>
                <Th>Статус пошти</Th>
                <Th align="right">Зареєстровано</Th>
              </Tr>
            </Thead>
            <Tbody>
              {customers.data.items.map((customer) => (
                <Tr key={customer.userId}>
                  <Td>
                    <Link
                      href={`/admin/customers/${customer.userId}`}
                      className="font-medium hover:underline"
                    >
                      {customer.email}
                    </Link>
                  </Td>
                  <Td className={customerFullName(customer) ? '' : 'text-muted'}>
                    {customerFullName(customer) ?? '—'}
                  </Td>
                  <Td className={customer.phone ? 'tabular-nums' : 'text-muted'}>
                    {customer.phone ?? '—'}
                  </Td>
                  <Td>
                    <EmailVerifiedBadge verified={customer.emailVerified} />
                  </Td>
                  <Td numeric>{formatRegisteredAt(customer)}</Td>
                </Tr>
              ))}
            </Tbody>
          </Table>
          <Pagination
            page={customers.data.page}
            totalPages={customers.data.totalPages}
            disabled={customers.loading}
            onPageChange={(next) => update({ page: next })}
          />
        </>
      )}
    </section>
  );
}

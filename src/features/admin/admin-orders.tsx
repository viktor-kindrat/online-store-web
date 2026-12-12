'use client';

import { ChevronRight, X } from 'lucide-react';
import Link from 'next/link';
import { Fragment, useState } from 'react';
import { LoadFailed } from '@/components/feedback/load-failed';
import { Badge, orderStatusTone } from '@/components/ui/badge';
import { Pagination } from '@/components/ui/pagination';
import { Select } from '@/components/ui/select';
import { Table, TableSkeleton, Tbody, Td, Th, Thead, Tr } from '@/components/ui/table';
import { useToast } from '@/components/ui/toast';
import { api } from '@/lib/api/client';
import type { AdminOrderList, AdminOrderView, OrderStatus, OrderView } from '@/lib/api/types';
import { useApiResource } from '@/lib/hooks/use-api-resource';
import { useClampedPage, useListParams } from '@/lib/hooks/use-list-params';
import { errorMessage } from '@/lib/utils/errors';
import { formatMinor } from '@/lib/utils/money';
import { orderStatusLabel } from '@/lib/utils/labels';
import { isUuid } from '@/lib/validation/uuid';
import { AdminOrderDetails } from './orders/admin-order-details';
import { useCustomerDetails } from './orders/use-customer-details';

const TABLE_COLUMN_COUNT = 5;
const ADMIN_ORDERS_PAGE_SIZE = 20;
const STATUS_PARAM = 'status';
const CUSTOMER_PARAM = 'customerId';

const ADMIN_STATUS_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PENDING_PAYMENT: ['CANCELLED'],
  PAID: ['PROCESSING'],
  PROCESSING: ['SHIPPED'],
  SHIPPED: ['DELIVERED'],
  DELIVERED: [],
  CANCELLED: [],
};

const ORDER_STATUSES = Object.keys(ADMIN_STATUS_TRANSITIONS) as OrderStatus[];

function isOrderStatus(value: string): value is OrderStatus {
  return (ORDER_STATUSES as string[]).includes(value);
}

export interface AdminOrderFilters {
  page: number;
  status?: OrderStatus | null;
  customerId?: string | null;
}

export function adminOrdersPath({ page, status, customerId }: AdminOrderFilters): string {
  const query = new URLSearchParams({
    page: String(page),
    limit: String(ADMIN_ORDERS_PAGE_SIZE),
  });
  if (status) {
    query.set(STATUS_PARAM, status);
  }
  if (customerId) {
    query.set(CUSTOMER_PARAM, customerId);
  }
  return `/admin/orders?${query.toString()}`;
}

function ExpandToggle({
  expanded,
  orderNumber,
  controls,
  onToggle,
}: {
  expanded: boolean;
  orderNumber: string;
  controls: string;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={expanded}
      aria-controls={controls}
      aria-label={`${expanded ? 'Згорнути' : 'Розгорнути'} деталі замовлення ${orderNumber}`}
      className="flex size-8 items-center justify-center rounded-control text-muted transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
    >
      <ChevronRight
        className={`size-4 transition-transform ${expanded ? 'rotate-90' : ''}`}
        aria-hidden
      />
    </button>
  );
}

function CustomerFilterChip({ customerId, onClear }: { customerId: string; onClear: () => void }) {
  const customer = useCustomerDetails(customerId);
  const label = customer.status === 'loaded' ? customer.customer.email : 'обраний покупець';
  return (
    <span className="inline-flex h-9 items-center gap-1 rounded-full border border-border bg-surface-muted pr-1 pl-3 text-sm">
      <span className="text-muted">Покупець:</span>
      <Link
        href={`/admin/customers/${customerId}`}
        className="max-w-56 truncate font-medium hover:underline"
      >
        {label}
      </Link>
      <button
        type="button"
        onClick={onClear}
        aria-label="Прибрати фільтр за покупцем"
        className="flex size-7 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        <X className="size-3.5" aria-hidden />
      </button>
    </span>
  );
}

export function AdminOrdersSkeleton() {
  return (
    <TableSkeleton
      rows={6}
      columns={[
        { cell: 'size-4' },
        { header: 'Замовлення', cell: 'h-4 w-20' },
        { header: 'Статус', cell: 'h-5 w-24 rounded-full' },
        { header: 'Сума', align: 'right', cell: 'h-4 w-16' },
        { header: 'Змінити', align: 'right', cell: 'h-8 w-44 rounded-control' },
      ]}
    />
  );
}

function StatusChangeSelect({
  order,
  onChange,
}: {
  order: AdminOrderView;
  onChange: (orderId: string, status: OrderStatus) => void;
}) {
  const nextStatuses = ADMIN_STATUS_TRANSITIONS[order.status];
  if (nextStatuses.length === 0) {
    return <span className="block text-left text-muted">—</span>;
  }
  return (
    <Select
      fullWidth
      selectSize="sm"
      aria-label={`Змінити статус замовлення ${order.number}`}
      value=""
      onChange={(event) => {
        if (isOrderStatus(event.target.value)) {
          onChange(order.id, event.target.value);
        }
      }}
    >
      <option value="">—</option>
      {nextStatuses.map((status) => (
        <option key={status} value={status}>
          {orderStatusLabel(status)}
        </option>
      ))}
    </Select>
  );
}

export function AdminOrdersTable({
  orders,
  onStatusChange,
}: {
  orders: readonly AdminOrderView[];
  onStatusChange: (orderId: string, status: OrderStatus) => void;
}) {
  const [expandedIds, setExpandedIds] = useState<ReadonlySet<string>>(new Set());

  function toggleExpanded(id: string): void {
    setExpandedIds((current) => {
      const next = new Set(current);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  return (
    <Table>
      <Thead>
        <Tr>
          <Th className="w-12">
            <span className="sr-only">Деталі</span>
          </Th>
          <Th>Замовлення</Th>
          <Th>Статус</Th>
          <Th align="right">Сума</Th>
          <Th align="right">Змінити</Th>
        </Tr>
      </Thead>
      <Tbody>
        {orders.map((order) => {
          const expanded = expandedIds.has(order.id);
          const detailsId = `order-details-${order.id}`;
          return (
            <Fragment key={order.id}>
              <Tr className={expanded ? 'bg-surface-muted/40' : ''}>
                <Td className="w-12 pr-0">
                  <ExpandToggle
                    expanded={expanded}
                    orderNumber={order.number}
                    controls={detailsId}
                    onToggle={() => toggleExpanded(order.id)}
                  />
                </Td>
                <Td className="font-medium tabular-nums">{order.number}</Td>
                <Td>
                  <Badge tone={orderStatusTone(order.status)}>
                    {orderStatusLabel(order.status)}
                  </Badge>
                </Td>
                <Td numeric className="font-semibold">
                  {formatMinor(order.totalMinor)}
                </Td>
                <Td align="right">
                  <div className="ml-auto w-44">
                    <StatusChangeSelect order={order} onChange={onStatusChange} />
                  </div>
                </Td>
              </Tr>
              {expanded ? (
                <Tr>
                  <Td
                    id={detailsId}
                    colSpan={TABLE_COLUMN_COUNT}
                    className="bg-surface-muted/40 px-4 pt-1 pb-5"
                  >
                    <AdminOrderDetails order={order} />
                  </Td>
                </Tr>
              ) : null}
            </Fragment>
          );
        })}
      </Tbody>
    </Table>
  );
}

export function useOrderStatusChange(onChanged: () => void) {
  const toast = useToast();
  return async (orderId: string, status: OrderStatus): Promise<void> => {
    const changed = await toast.run(
      () => api.patch<OrderView>(`/admin/orders/${orderId}/status`, { status }),
      { success: 'Статус замовлення оновлено', error: 'Не вдалося змінити статус' },
    );
    if (changed) {
      onChanged();
    }
  };
}

export function AdminOrders() {
  const { page, value, update } = useListParams();
  const rawStatus = value(STATUS_PARAM);
  const status = isOrderStatus(rawStatus) ? rawStatus : null;
  const rawCustomerId = value(CUSTOMER_PARAM);
  const customerId = isUuid(rawCustomerId) ? rawCustomerId : null;
  const orders = useApiResource<AdminOrderList>(adminOrdersPath({ page, status, customerId }));
  useClampedPage(orders.data, update);
  const changeStatus = useOrderStatusChange(orders.reload);
  const filtered = status !== null || customerId !== null;

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <Select
          aria-label="Фільтр за статусом"
          value={status ?? ''}
          onChange={(event) => update({ [STATUS_PARAM]: event.target.value || null })}
        >
          <option value="">Усі статуси</option>
          {ORDER_STATUSES.map((option) => (
            <option key={option} value={option}>
              {orderStatusLabel(option)}
            </option>
          ))}
        </Select>
        {customerId ? (
          <CustomerFilterChip
            customerId={customerId}
            onClear={() => update({ [CUSTOMER_PARAM]: null })}
          />
        ) : null}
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
        <p className="text-muted">
          {filtered ? 'Замовлень за цими фільтрами немає.' : 'Замовлень ще немає.'}
        </p>
      ) : (
        <>
          <AdminOrdersTable
            orders={orders.data.items}
            onStatusChange={(orderId, next) => void changeStatus(orderId, next)}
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

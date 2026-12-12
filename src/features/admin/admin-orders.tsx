'use client';

import { ChevronRight } from 'lucide-react';
import { Fragment, useEffect, useState } from 'react';
import { Badge, orderStatusTone } from '@/components/ui/badge';
import { Select } from '@/components/ui/select';
import { Table, TableSkeleton, Tbody, Td, Th, Thead, Tr } from '@/components/ui/table';
import { useToast } from '@/components/ui/toast';
import { api } from '@/lib/api/client';
import type { AdminOrderView, OrderStatus, OrderView } from '@/lib/api/types';
import { formatMinor } from '@/lib/utils/money';
import { orderStatusLabel } from '@/lib/utils/labels';
import { AdminOrderDetails } from './orders/admin-order-details';

const TABLE_COLUMN_COUNT = 5;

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

const ADMIN_STATUS_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PENDING_PAYMENT: ['CANCELLED'],
  PAID: ['PROCESSING'],
  PROCESSING: ['SHIPPED'],
  SHIPPED: ['DELIVERED'],
  DELIVERED: [],
  CANCELLED: [],
};

export function AdminOrders() {
  const toast = useToast();
  const [orders, setOrders] = useState<AdminOrderView[]>([]);
  const [expandedIds, setExpandedIds] = useState<ReadonlySet<string>>(new Set());
  const [loading, setLoading] = useState(true);

  async function reload(): Promise<void> {
    const data = await api.get<AdminOrderView[]>('/admin/orders').catch(() => null);
    if (data) {
      setOrders(data);
    }
  }

  useEffect(() => {
    let active = true;
    api
      .get<AdminOrderView[]>('/admin/orders')
      .then((loaded) => {
        if (active) {
          setOrders(loaded);
        }
      })
      .catch((cause: unknown) => {
        if (active) {
          toast.reportError(cause, 'Не вдалося завантажити замовлення');
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [toast]);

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

  async function changeStatus(id: string, status: OrderStatus): Promise<void> {
    await toast.run(
      async () => {
        await api.patch<OrderView>(`/admin/orders/${id}/status`, { status });
        await reload();
      },
      { success: 'Статус замовлення оновлено', error: 'Не вдалося змінити статус' },
    );
  }

  if (loading) {
    return (
      <section className="flex flex-col gap-4">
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
      </section>
    );
  }

  return (
    <section className="flex flex-col gap-4">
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
            const nextStatuses = ADMIN_STATUS_TRANSITIONS[order.status];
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
                      {nextStatuses.length === 0 ? (
                        <span className="block text-left text-muted">—</span>
                      ) : (
                        <Select
                          fullWidth
                          selectSize="sm"
                          aria-label="Змінити статус"
                          value=""
                          onChange={(event) => {
                            if (event.target.value) {
                              void changeStatus(
                                order.id,
                                event.target.value as OrderStatus,
                              );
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
                      )}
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
    </section>
  );
}

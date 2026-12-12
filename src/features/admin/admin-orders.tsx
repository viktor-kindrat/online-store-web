'use client';

import { useEffect, useState } from 'react';
import { Badge, orderStatusTone } from '@/components/ui/badge';
import { Select } from '@/components/ui/select';
import { Table, TableSkeleton, Tbody, Td, Th, Thead, Tr } from '@/components/ui/table';
import { useToast } from '@/components/ui/toast';
import { api } from '@/lib/api/client';
import type { OrderStatus, OrderView } from '@/lib/api/types';
import { formatMinor } from '@/lib/utils/money';
import { orderStatusLabel } from '@/lib/utils/labels';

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
  const [orders, setOrders] = useState<OrderView[]>([]);
  const [loading, setLoading] = useState(true);

  async function reload(): Promise<void> {
    const data = await api.get<OrderView[]>('/admin/orders').catch(() => null);
    if (data) {
      setOrders(data);
    }
  }

  useEffect(() => {
    let active = true;
    api
      .get<OrderView[]>('/admin/orders')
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
            <Th>Замовлення</Th>
            <Th>Статус</Th>
            <Th align="right">Сума</Th>
            <Th align="right">Змінити</Th>
          </Tr>
        </Thead>
        <Tbody>
          {orders.map((order) => {
            const nextStatuses = ADMIN_STATUS_TRANSITIONS[order.status];
            return (
              <Tr key={order.id}>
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
            );
          })}
        </Tbody>
      </Table>
    </section>
  );
}

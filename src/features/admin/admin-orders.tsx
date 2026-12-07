'use client';

import { useEffect, useState } from 'react';
import { Badge, orderStatusTone } from '@/components/ui/badge';
import { Select } from '@/components/ui/select';
import { TableRowsSkeleton } from '@/components/ui/skeleton';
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
        <TableRowsSkeleton rows={6} cols={4} />
      </section>
    );
  }

  return (
    <section className="flex flex-col gap-4">
      <table className="w-full text-left text-sm">
        <thead className="text-muted">
          <tr>
            <th className="py-2">Замовлення</th>
            <th>Статус</th>
            <th className="pr-6 text-right">Сума</th>
            <th className="text-right">Змінити</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {orders.map((order) => {
            const nextStatuses = ADMIN_STATUS_TRANSITIONS[order.status];
            return (
              <tr key={order.id}>
                <td className="py-2 font-mono text-xs">{order.id.slice(0, 8)}</td>
                <td>
                  <Badge tone={orderStatusTone(order.status)}>
                    {orderStatusLabel(order.status)}
                  </Badge>
                </td>
                <td className="py-2 pr-6 text-right tabular-nums font-semibold">
                  {formatMinor(order.totalMinor)}
                </td>
                <td className="py-2 text-right">
                  <div className="ml-auto w-44">
                    {nextStatuses.length === 0 ? (
                      <span className="block py-1.5 pl-2.5 text-left text-muted">
                        —
                      </span>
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
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}

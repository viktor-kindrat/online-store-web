'use client';

import { CreditCard, XCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { api, ApiError } from '@/lib/api/client';
import { Badge, orderStatusTone } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { useOrderCancellation } from '@/features/orders/use-order-cancellation';
import { useOrderPayment } from '@/features/payments/use-order-payment';
import type { OrderView } from '@/lib/api/types';
import { formatMinor } from '@/lib/utils/money';
import { orderStatusLabel } from '@/lib/utils/labels';

export function OrdersView() {
  const router = useRouter();
  const [orders, setOrders] = useState<OrderView[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const { pay, payingOrderId } = useOrderPayment();
  const markCancelled = useCallback((orderId: string) => {
    setOrders((current) =>
      current.map((order) =>
        order.id === orderId
          ? { ...order, status: 'CANCELLED', cancellable: false }
          : order,
      ),
    );
  }, []);
  const cancellation = useOrderCancellation(markCancelled);

  useEffect(() => {
    let active = true;
    api
      .get<OrderView[]>('/orders')
      .then((loaded) => {
        if (active) {
          setOrders(loaded);
        }
      })
      .catch((cause: unknown) => {
        if (cause instanceof ApiError && cause.status === 401) {
          router.push('/login?next=/orders');
          return;
        }
        if (active) {
          setError(
            cause instanceof ApiError
              ? cause.message
              : 'Не вдалося завантажити',
          );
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
  }, [router]);

  if (loading) {
    return (
      <div className="flex flex-col divide-y divide-border">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="flex items-center justify-between py-3">
            <div className="flex flex-col gap-2">
              <Skeleton className="h-4 w-64" />
              <Skeleton className="h-3 w-40" />
            </div>
            <div className="flex flex-col items-end gap-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-3 w-16" />
            </div>
          </div>
        ))}
      </div>
    );
  }
  if (error) {
    return <p className="text-danger">{error}</p>;
  }
  if (orders.length === 0) {
    return <p>Замовлень ще немає.</p>;
  }

  const target = cancellation.target;
  const refundOnCancel = target !== null && target.status !== 'PENDING_PAYMENT';

  return (
    <>
      <ul className="flex flex-col divide-y divide-border">
        {orders.map((order) => (
          <li
            key={order.id}
            className="flex items-center justify-between gap-4 py-3"
          >
            <div>
              <p className="font-mono text-sm">{order.id}</p>
              <p className="text-sm text-muted">
                {new Date(order.createdAt).toLocaleString()}
              </p>
            </div>
            <div className="flex flex-col items-end gap-1">
              <Badge tone={orderStatusTone(order.status)}>
                {orderStatusLabel(order.status)}
              </Badge>
              <p className="font-semibold tabular-nums">
                {formatMinor(order.totalMinor)}
              </p>
              {order.cancellable ? (
                <div className="mt-1 flex flex-wrap justify-end gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={cancellation.cancelling}
                    onClick={() => cancellation.request(order)}
                  >
                    <XCircle className="size-4" aria-hidden />
                    Скасувати
                  </Button>
                  {order.status === 'PENDING_PAYMENT' ? (
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={payingOrderId !== null}
                      onClick={() => void pay(order.id)}
                    >
                      <CreditCard className="size-4" aria-hidden />
                      {payingOrderId === order.id
                        ? 'Перехід до оплати…'
                        : 'Сплатити'}
                    </Button>
                  ) : null}
                </div>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
      <ConfirmDialog
        open={target !== null}
        title="Скасувати замовлення?"
        description={
          target
            ? refundOnCancel
              ? `${formatMinor(target.totalMinor)} буде повернено на картку, з якої ви оплатили. Зарахування може тривати кілька банківських днів.`
              : 'Зарезервовані товари повернуться в продаж, а оплатити це замовлення вже не вийде.'
            : undefined
        }
        confirmLabel="Так, скасувати"
        cancelLabel="Залишити"
        destructive
        loading={cancellation.cancelling}
        onConfirm={() => void cancellation.confirm()}
        onCancel={cancellation.dismiss}
      />
    </>
  );
}

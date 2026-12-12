'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { api, ApiError } from '@/lib/api/client';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { useOrderCancellation } from '@/features/orders/use-order-cancellation';
import { useOrderPayment } from '@/features/payments/use-order-payment';
import { OrderActions } from './order-actions';
import { OrderListItem } from './order-list-item';
import type { OrderView } from '@/lib/api/types';
import { formatMinor } from '@/lib/utils/money';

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
      <div className="flex flex-col gap-4">
        {Array.from({ length: 3 }, (_, index) => (
          <div
            key={index}
            className="flex flex-col gap-4 rounded-xl border border-border p-4 sm:p-5"
          >
            <div className="flex items-start justify-between">
              <div className="flex flex-col gap-2">
                <Skeleton className="h-5 w-48" />
                <Skeleton className="h-3 w-36" />
              </div>
              <Skeleton className="h-6 w-24" />
            </div>
            <div className="flex gap-2">
              {Array.from({ length: 3 }, (_, thumb) => (
                <Skeleton key={thumb} className="size-14" />
              ))}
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
      <ul className="flex flex-col gap-4">
        {orders.map((order) => (
          <li key={order.id}>
            <OrderListItem
              order={order}
              actions={
                order.cancellable ? (
                  <OrderActions
                    order={order}
                    cancelling={cancellation.cancelling}
                    payingOrderId={payingOrderId}
                    onCancel={cancellation.request}
                    onPay={(orderId) => void pay(orderId)}
                  />
                ) : null
              }
            />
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

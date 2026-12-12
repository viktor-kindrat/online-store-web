'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Pagination } from '@/components/ui/pagination';
import { Skeleton } from '@/components/ui/skeleton';
import { ApiError } from '@/lib/api/client';
import { useApiResource } from '@/lib/hooks/use-api-resource';
import { useListParams } from '@/lib/hooks/use-list-params';
import { errorMessage } from '@/lib/utils/errors';
import { useOrderCancellation } from '@/features/orders/use-order-cancellation';
import { useOrderPayment } from '@/features/payments/use-order-payment';
import { OrderActions } from './order-actions';
import { OrderListItem } from './order-list-item';
import type { OrderList } from '@/lib/api/types';
import { formatMinor } from '@/lib/utils/money';

const ORDERS_PAGE_SIZE = 10;

export function OrdersSkeleton() {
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

export function OrdersView() {
  const router = useRouter();
  const { page, update } = useListParams();
  const orders = useApiResource<OrderList>(`/orders?page=${page}&limit=${ORDERS_PAGE_SIZE}`);
  const unauthorized = orders.error instanceof ApiError && orders.error.status === 401;
  const { pay, payingOrderId } = useOrderPayment();
  const { mutate } = orders;
  const markCancelled = useCallback(
    (orderId: string) =>
      mutate((current) => ({
        ...current,
        items: current.items.map((order) =>
          order.id === orderId
            ? { ...order, status: 'CANCELLED' as const, cancellable: false }
            : order,
        ),
      })),
    [mutate],
  );
  const cancellation = useOrderCancellation(markCancelled);

  useEffect(() => {
    if (unauthorized) {
      router.replace('/login?next=/orders');
    }
  }, [unauthorized, router]);

  const loading = orders.data === null && (orders.loading || unauthorized);
  if (loading) {
    return <OrdersSkeleton />;
  }
  if (orders.data === null) {
    return (
      <div className="flex flex-col items-start gap-3">
        <p className="text-danger-text">{errorMessage(orders.error, 'Не вдалося завантажити замовлення')}</p>
        <Button variant="outline" size="sm" onClick={orders.reload}>
          Спробувати ще раз
        </Button>
      </div>
    );
  }
  if (orders.data.total === 0) {
    return <p>Замовлень ще немає.</p>;
  }

  const target = cancellation.target;
  const refundOnCancel = target !== null && target.status !== 'PENDING_PAYMENT';

  return (
    <>
      <ul className="flex flex-col gap-4">
        {orders.data.items.map((order) => (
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
      <div className="mt-6">
        <Pagination
          page={orders.data.page}
          totalPages={orders.data.totalPages}
          disabled={orders.loading}
          onPageChange={(next) => update({ page: next })}
        />
      </div>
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

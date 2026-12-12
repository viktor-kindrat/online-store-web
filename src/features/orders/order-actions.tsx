import { CreditCard, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { OrderView } from '@/lib/api/types';

export function OrderActions({
  order,
  cancelling,
  payingOrderId,
  onCancel,
  onPay,
}: {
  order: OrderView;
  cancelling: boolean;
  payingOrderId: string | null;
  onCancel: (order: OrderView) => void;
  onPay: (orderId: string) => void;
}) {
  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        disabled={cancelling}
        onClick={() => onCancel(order)}
      >
        <XCircle className="size-4" aria-hidden />
        Скасувати
      </Button>
      {order.status === 'PENDING_PAYMENT' ? (
        <Button
          variant="outline"
          size="sm"
          disabled={payingOrderId !== null}
          onClick={() => onPay(order.id)}
        >
          <CreditCard className="size-4" aria-hidden />
          {payingOrderId === order.id ? 'Перехід до оплати…' : 'Сплатити'}
        </Button>
      ) : null}
    </>
  );
}

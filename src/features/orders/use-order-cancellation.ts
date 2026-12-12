'use client';

import { useCallback, useState } from 'react';
import { useToast } from '@/components/ui/toast';
import { api } from '@/lib/api/client';
import type { OrderCancellationView, OrderView } from '@/lib/api/types';
import { formatMinor } from '@/lib/utils/money';

export function useOrderCancellation(onCancelled: (orderId: string) => void) {
  const toast = useToast();
  const [target, setTarget] = useState<OrderView | null>(null);
  const [cancelling, setCancelling] = useState(false);

  const dismiss = useCallback(() => {
    if (!cancelling) {
      setTarget(null);
    }
  }, [cancelling]);

  const confirm = useCallback(async (): Promise<void> => {
    if (!target) {
      return;
    }
    setCancelling(true);
    try {
      const result = await api.post<OrderCancellationView>(
        `/orders/${target.id}/cancellation`,
      );
      onCancelled(result.orderId);
      toast.success(
        result.refundedMinor > 0
          ? `Замовлення скасовано. ${formatMinor(result.refundedMinor)} повернуто на картку`
          : 'Замовлення скасовано',
      );
      setTarget(null);
    } catch (cause) {
      toast.reportError(cause, 'Не вдалося скасувати замовлення');
    } finally {
      setCancelling(false);
    }
  }, [onCancelled, target, toast]);

  return { target, request: setTarget, dismiss, confirm, cancelling };
}

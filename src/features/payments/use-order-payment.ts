'use client';

import { useCallback, useState } from 'react';
import { useToast } from '@/components/ui/toast';
import { api } from '@/lib/api/client';
import type { PaymentInitiatedView } from '@/lib/api/types';

function submitPaymentForm(payment: PaymentInitiatedView): void {
  if (!payment.formFields) {
    return;
  }
  const form = document.createElement('form');
  form.method = 'POST';
  form.action = payment.redirectUrl;
  for (const [key, raw] of Object.entries(payment.formFields)) {
    const values = Array.isArray(raw) ? raw : [raw];
    for (const value of values) {
      const input = document.createElement('input');
      input.type = 'hidden';
      input.name = key;
      input.value = String(value);
      form.appendChild(input);
    }
  }
  document.body.appendChild(form);
  form.submit();
}

export function isRedirectingToProvider(payment: PaymentInitiatedView): boolean {
  return payment.method === 'POST' && Boolean(payment.formFields);
}

export function useOrderPayment() {
  const toast = useToast();
  const [payingOrderId, setPayingOrderId] = useState<string | null>(null);

  const pay = useCallback(
    async (orderId: string): Promise<PaymentInitiatedView | null> => {
      setPayingOrderId(orderId);
      try {
        const initiated = await api.post<PaymentInitiatedView>(
          `/orders/${orderId}/payments`,
        );
        if (isRedirectingToProvider(initiated)) {
          submitPaymentForm(initiated);
          return initiated;
        }
        toast.success('Платіж ініційовано');
        setPayingOrderId(null);
        return initiated;
      } catch (cause) {
        toast.reportError(cause, 'Не вдалося здійснити оплату');
        setPayingOrderId(null);
        return null;
      }
    },
    [toast],
  );

  return { pay, payingOrderId };
}

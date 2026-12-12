'use client';

import { useCallback, useState } from 'react';
import { useToast } from '@/components/ui/toast';
import { api } from '@/lib/api/client';
import {
  idempotencyConflictMessage,
  isAttemptInProgress,
  isIdempotencyConflict,
  useIdempotencyKey,
} from '@/lib/api/idempotency';
import type { PaymentInitiatedView } from '@/lib/api/types';

const TRUSTED_PAYMENT_ORIGINS: ReadonlySet<string> = new Set([
  'https://secure.wayforpay.com',
]);

const UNTRUSTED_PAYMENT_MESSAGE =
  'Платіжний сервіс повернув невідому адресу оплати. Спробуйте ще раз або зверніться до підтримки.';

function isSameOriginPath(redirectUrl: string, url: URL): boolean {
  return (
    redirectUrl.startsWith('/') &&
    !redirectUrl.startsWith('//') &&
    url.origin === window.location.origin
  );
}

function trustedPaymentAction(redirectUrl: string): string | null {
  try {
    const url = new URL(redirectUrl, window.location.origin);
    if (isSameOriginPath(redirectUrl, url) || TRUSTED_PAYMENT_ORIGINS.has(url.origin)) {
      return url.href;
    }
    return null;
  } catch {
    return null;
  }
}

function submitPaymentForm(
  action: string,
  fields: NonNullable<PaymentInitiatedView['formFields']>,
): void {
  const form = document.createElement('form');
  form.method = 'POST';
  form.action = action;
  for (const [key, raw] of Object.entries(fields)) {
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
  const paymentAttempt = useIdempotencyKey();

  const pay = useCallback(
    async (orderId: string): Promise<PaymentInitiatedView | null> => {
      setPayingOrderId(orderId);
      try {
        const initiated = await api.post<PaymentInitiatedView>(
          `/orders/${orderId}/payments`,
          undefined,
          { headers: paymentAttempt.headersFor(orderId) },
        );
        paymentAttempt.reset();
        if (isRedirectingToProvider(initiated) && initiated.formFields) {
          const action = trustedPaymentAction(initiated.redirectUrl);
          if (!action) {
            toast.error(UNTRUSTED_PAYMENT_MESSAGE);
            setPayingOrderId(null);
            return null;
          }
          submitPaymentForm(action, initiated.formFields);
          return initiated;
        }
        toast.success('Платіж ініційовано');
        setPayingOrderId(null);
        return initiated;
      } catch (cause) {
        if (isIdempotencyConflict(cause)) {
          if (!isAttemptInProgress(cause)) {
            paymentAttempt.reset();
          }
          toast.error(idempotencyConflictMessage(cause));
        } else {
          toast.reportError(cause, 'Не вдалося здійснити оплату');
        }
        setPayingOrderId(null);
        return null;
      }
    },
    [toast, paymentAttempt],
  );

  return { pay, payingOrderId };
}

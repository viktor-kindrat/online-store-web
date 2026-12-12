'use client';

import { CheckCircle2, CreditCard, Lock } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/components/ui/toast';
import { api, ApiError } from '@/lib/api/client';
import {
  idempotencyConflictMessage,
  isAttemptInProgress,
  isIdempotencyConflict,
  useIdempotencyKey,
} from '@/lib/api/idempotency';
import { useEmailVerificationPrompt } from '@/features/auth/email-verification/email-verification-provider';
import { UnverifiedEmailNotice } from '@/features/auth/email-verification/unverified-email-notice';
import { useSession } from '@/features/auth/session';
import { useCart, type CartLine } from '@/features/cart/cart-store';
import { CheckoutAccountStep } from '@/features/checkout/checkout-account-step';
import { OrderLimitNotice } from '@/features/cart/order-limit-notice';
import {
  exceedsSubtotalLimit,
  useOrderLimits,
} from '@/features/checkout/order-limits';
import { PromoCodeField } from '@/features/checkout/promo-code-field';
import {
  promoErrorMessage,
  useCheckoutQuote,
} from '@/features/checkout/use-checkout-quote';
import {
  isRedirectingToProvider,
  useOrderPayment,
} from '@/features/payments/use-order-payment';
import type {
  DeliveryMethod,
  DeliveryMethodCode,
  OrderView,
  PaymentInitiatedView,
  QuoteView,
} from '@/lib/api/types';
import { formatMinor } from '@/lib/utils/money';
import { mediaUrl } from '@/lib/utils/media';
import { deliveryMethodLabel, orderStatusLabel } from '@/lib/utils/labels';

const LIMIT_ERROR_MESSAGES: Record<string, string> = {
  ORDER_TOTAL_LIMIT_EXCEEDED:
    'Сума замовлення перевищує допустиму. Зменште кількість товарів.',
  CART_ITEM_QUANTITY_LIMIT_EXCEEDED:
    'Кількість одного з товарів перевищує ліміт на одне замовлення.',
  ORDER_ITEM_QUANTITY_LIMIT_EXCEEDED:
    'Кількість одного з товарів перевищує ліміт на одне замовлення.',
  CART_LIMIT_EXCEEDED: 'Забагато різних товарів в одному замовленні.',
  ORDER_TOTAL_NOT_PAYABLE:
    'Сума до сплати не може бути нульовою. Оберіть платну доставку.',
};

function CheckoutSummary({
  lines,
  subtotalMinor: localSubtotalMinor,
  deliveryFeeMinor: localDeliveryFeeMinor,
  quote = null,
  appliedPromo = null,
}: {
  lines: CartLine[];
  subtotalMinor: number;
  deliveryFeeMinor: number | null;
  quote?: QuoteView | null;
  appliedPromo?: string | null;
}) {
  const subtotalMinor = quote?.subtotalMinor ?? localSubtotalMinor;
  const deliveryFeeMinor = quote?.deliveryFeeMinor ?? localDeliveryFeeMinor;
  const discountMinor = quote?.discountMinor ?? 0;
  const totalMinor =
    quote?.totalMinor ?? subtotalMinor + (deliveryFeeMinor ?? 0);
  const lineTotalOf = (line: CartLine): number =>
    quote?.items.find((item) => item.productId === line.productId)
      ?.lineTotalMinor ?? line.unitPriceMinor * line.quantity;
  return (
    <aside
      aria-label="Ваше замовлення"
      className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-5 shadow-[var(--shadow-1)] lg:sticky lg:top-24"
    >
      <h2 className="text-lg font-semibold">Ваше замовлення</h2>
      <ul className="flex flex-col gap-3">
        {lines.map((line) => {
          const src = mediaUrl(line.imageUrl);
          return (
            <li key={line.productId} className="flex items-center gap-3 text-sm">
              <span className="size-12 shrink-0 overflow-hidden rounded-control border border-border bg-surface-muted">
                {src ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={src} alt="" className="h-full w-full object-cover" />
                ) : null}
              </span>
              <span className="min-w-0 flex-1">
                <span className="line-clamp-2">{line.name}</span>
                <span className="text-muted tabular-nums">× {line.quantity}</span>
              </span>
              <span className="font-medium tabular-nums">
                {formatMinor(lineTotalOf(line))}
              </span>
            </li>
          );
        })}
      </ul>
      <dl className="flex flex-col gap-2 border-t border-border pt-3 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-muted">Товари</dt>
          <dd className="tabular-nums">{formatMinor(subtotalMinor)}</dd>
        </div>
        {discountMinor > 0 ? (
          <div className="flex justify-between gap-4 text-success">
            <dt>Знижка{appliedPromo ? ` (${appliedPromo})` : ''}</dt>
            <dd className="tabular-nums">−{formatMinor(discountMinor)}</dd>
          </div>
        ) : null}
        <div className="flex justify-between gap-4">
          <dt className="text-muted">Доставка</dt>
          <dd className="tabular-nums">
            {deliveryFeeMinor === null
              ? 'обирається далі'
              : deliveryFeeMinor === 0
                ? 'безкоштовно'
                : formatMinor(deliveryFeeMinor)}
          </dd>
        </div>
        <div className="mt-1 flex justify-between gap-4 border-t border-border pt-3 text-base">
          <dt className="font-semibold">Разом</dt>
          <dd className="font-semibold tabular-nums">{formatMinor(totalMinor)}</dd>
        </div>
      </dl>
    </aside>
  );
}

const EMAIL_NOT_VERIFIED = 'EMAIL_NOT_VERIFIED';

const CHECKOUT_GRID =
  'grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start';

export function CheckoutView() {
  const { user, loading, refresh } = useSession();
  const { lines, subtotalMinor, ready, clear } = useCart();
  const toast = useToast();
  const { pay: payOrder, payingOrderId } = useOrderPayment();
  const { openVerification } = useEmailVerificationPrompt();
  const limits = useOrderLimits();
  const overLimit = exceedsSubtotalLimit(subtotalMinor, limits);

  const [methods, setMethods] = useState<DeliveryMethod[]>([]);
  const [deliveryMethod, setDeliveryMethod] =
    useState<DeliveryMethodCode>('COURIER');
  const [city, setCity] = useState('');
  const [street, setStreet] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [order, setOrder] = useState<OrderView | null>(null);
  const [payment, setPayment] = useState<PaymentInitiatedView | null>(null);
  const [placing, setPlacing] = useState(false);
  const orderAttempt = useIdempotencyKey();
  const checkoutQuote = useCheckoutQuote(
    lines,
    deliveryMethod,
    Boolean(user) && ready,
  );

  useEffect(() => {
    let active = true;
    api
      .get<DeliveryMethod[]>('/delivery-methods')
      .then((loaded) => {
        if (active) {
          setMethods(loaded);
        }
      })
      .catch((cause: unknown) => {
        if (active) {
          toast.reportError(cause, 'Не вдалося завантажити доставку');
        }
      });
    return () => {
      active = false;
    };
  }, [toast]);

  async function placeOrder(): Promise<void> {
    setPlacing(true);
    try {
      await checkoutQuote.syncCart(lines);
      const body = {
        deliveryMethod,
        shippingAddress: { city, street, postalCode },
        ...(checkoutQuote.appliedPromo
          ? { promoCode: checkoutQuote.appliedPromo }
          : {}),
      };
      const fingerprint = JSON.stringify({
        body,
        lines: lines.map((line) => [line.productId, line.quantity]),
      });
      const placed = await api.post<OrderView>('/orders', body, {
        headers: orderAttempt.headersFor(fingerprint),
      });
      orderAttempt.reset();
      clear();
      setOrder(placed);
      toast.success('Замовлення оформлено');
    } catch (cause) {
      if (isIdempotencyConflict(cause)) {
        if (!isAttemptInProgress(cause)) {
          orderAttempt.reset();
        }
        toast.error(idempotencyConflictMessage(cause));
        return;
      }
      if (cause instanceof ApiError && cause.status === 401) {
        await refresh();
        toast.error('Сесія завершилася — увійдіть знову.');
        return;
      }
      if (cause instanceof ApiError && cause.code === EMAIL_NOT_VERIFIED) {
        await refresh();
        openVerification();
        return;
      }
      const limitMessage =
        cause instanceof ApiError ? LIMIT_ERROR_MESSAGES[cause.code] : undefined;
      const message = limitMessage ?? promoErrorMessage(cause);
      if (message) {
        toast.error(message);
        return;
      }
      toast.reportError(cause, 'Не вдалося оформити замовлення');
    } finally {
      setPlacing(false);
    }
  }

  async function pay(): Promise<void> {
    if (!order) {
      return;
    }
    const initiated = await payOrder(order.id);
    if (initiated) {
      setPayment(initiated);
    }
  }

  if (loading || !ready) {
    return (
      <section className="flex max-w-md flex-col gap-4">
        <Skeleton className="h-7 w-40" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
      </section>
    );
  }

  if (order) {
    return (
      <section className="flex flex-col gap-4">
        <p className="inline-flex items-center gap-2 text-success">
          <CheckCircle2 className="size-5" aria-hidden />
          Замовлення <span className="font-mono">{order.id}</span> створено —{' '}
          {orderStatusLabel(order.status)}
        </p>
        <p className="text-lg">
          Сума:{' '}
          <span className="font-semibold tabular-nums">
            {formatMinor(order.totalMinor)}
          </span>
        </p>
        {payment ? (
          <div className="rounded-xl border border-border bg-surface p-4">
            {isRedirectingToProvider(payment) ? (
              <p>Перенаправлення до платіжного сервісу…</p>
            ) : (
              <>
                <p>
                  Номер платежу:{' '}
                  <span className="font-mono">{payment.providerReference}</span>
                </p>
                <p className="break-all text-sm text-muted">
                  Перенаправлення: {payment.redirectUrl}
                </p>
              </>
            )}
          </div>
        ) : (
          <Button
            variant="primary"
            onClick={() => void pay()}
            disabled={payingOrderId !== null}
            className="w-fit"
          >
            <CreditCard className="size-4" aria-hidden />
            {payingOrderId ? 'Перехід до оплати…' : 'Сплатити'}
          </Button>
        )}
      </section>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="flex flex-col gap-3">
        <p>Ваш кошик порожній.</p>
        <Link href="/" className="w-fit text-sm hover:underline">
          Перейти до каталогу
        </Link>
      </div>
    );
  }

  const selectedMethod = methods.find((method) => method.code === deliveryMethod);

  if (!user) {
    return (
      <div className={CHECKOUT_GRID}>
        <CheckoutAccountStep />
        <CheckoutSummary
          lines={lines}
          subtotalMinor={subtotalMinor}
          deliveryFeeMinor={null}
        />
      </div>
    );
  }

  return (
    <div className={CHECKOUT_GRID}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void placeOrder();
        }}
        className="flex max-w-md flex-col gap-4"
      >
        <div className="flex flex-col gap-1">
          <h2 className="text-lg font-semibold">Доставка</h2>
          <p className="text-sm text-muted">Ви увійшли як {user.email}</p>
        </div>
        {user.emailVerified ? null : <UnverifiedEmailNotice email={user.email} />}
        <label className="flex flex-col gap-1 text-sm">
          Спосіб доставки
          <Select
            fullWidth
            value={deliveryMethod}
            onChange={(event) =>
              setDeliveryMethod(event.target.value as DeliveryMethodCode)
            }
          >
            {methods.map((method) => (
              <option key={method.code} value={method.code}>
                {deliveryMethodLabel(method.code)} ({formatMinor(method.feeMinor)})
              </option>
            ))}
          </Select>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Місто
          <Input
            autoComplete="address-level2"
            required
            value={city}
            maxLength={200}
            onChange={(event) => setCity(event.target.value)}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Вулиця
          <Input
            autoComplete="street-address"
            required
            value={street}
            maxLength={200}
            onChange={(event) => setStreet(event.target.value)}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Поштовий індекс
          <Input
            autoComplete="postal-code"
            required
            value={postalCode}
            maxLength={20}
            onChange={(event) => setPostalCode(event.target.value)}
          />
        </label>
        <PromoCodeField
          appliedPromo={checkoutQuote.appliedPromo}
          error={checkoutQuote.promoError}
          checking={checkoutQuote.quoting}
          onApply={checkoutQuote.applyPromo}
          onRemove={checkoutQuote.removePromo}
        />
        {overLimit && limits ? (
          <OrderLimitNotice maxSubtotalMinor={limits.maxSubtotalMinor} />
        ) : null}
        <Button
          variant="primary"
          size="lg"
          type="submit"
          disabled={
            placing || overLimit || !user.emailVerified || checkoutQuote.quoting
          }
        >
          <CheckCircle2 className="size-4" aria-hidden />
          {placing ? 'Оформлення…' : 'Підтвердити замовлення'}
        </Button>
        <p className="inline-flex items-center gap-1.5 text-xs text-muted">
          <Lock className="size-3.5" aria-hidden />
          Оплата відбувається на захищеній сторінці платіжного сервісу.
        </p>
      </form>
      <CheckoutSummary
        lines={lines}
        subtotalMinor={subtotalMinor}
        deliveryFeeMinor={selectedMethod ? selectedMethod.feeMinor : null}
        quote={checkoutQuote.quote}
        appliedPromo={checkoutQuote.appliedPromo}
      />
    </div>
  );
}

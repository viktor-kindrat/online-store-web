'use client';

import { CheckCircle2, CreditCard } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { Select } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/components/ui/toast';
import { api, ApiError } from '@/lib/api/client';
import { useSession } from '@/features/auth/session';
import { useCart } from '@/features/cart/cart-store';
import type {
  DeliveryMethod,
  DeliveryMethodCode,
  OrderView,
  PaymentInitiatedView,
} from '@/lib/api/types';
import { formatMinor } from '@/lib/utils/money';
import { deliveryMethodLabel, orderStatusLabel } from '@/lib/utils/labels';

type AuthMode = 'login' | 'register';

function submitWayForPay(payment: PaymentInitiatedView): void {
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

export function CheckoutView() {
  const { user, loading, refresh } = useSession();
  const { lines, subtotalMinor, ready, clear } = useCart();
  const toast = useToast();

  const [methods, setMethods] = useState<DeliveryMethod[]>([]);
  const [deliveryMethod, setDeliveryMethod] =
    useState<DeliveryMethodCode>('COURIER');
  const [city, setCity] = useState('');
  const [street, setStreet] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [order, setOrder] = useState<OrderView | null>(null);
  const [payment, setPayment] = useState<PaymentInitiatedView | null>(null);
  const [placing, setPlacing] = useState(false);

  const [authMode, setAuthMode] = useState<AuthMode>('register');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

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

  async function authenticate(): Promise<void> {
    setAuthSubmitting(true);
    const ok = await toast.run(
      () =>
        api.post(`/auth/${authMode}`, {
          email: authEmail,
          password: authPassword,
        }),
      {
        success: authMode === 'login' ? 'Вітаємо знову!' : 'Акаунт створено',
        error: 'Не вдалося автентифікуватися',
      },
    );
    if (ok) {
      await refresh();
    }
    setAuthSubmitting(false);
  }

  async function placeOrder(): Promise<void> {
    setPlacing(true);
    try {
      for (const line of lines) {
        await api.post('/cart/items', {
          productId: line.productId,
          quantity: line.quantity,
        });
      }
      const placed = await api.post<OrderView>('/orders', {
        deliveryMethod,
        shippingAddress: { city, street, postalCode },
      });
      clear();
      setOrder(placed);
      toast.success('Замовлення оформлено');
    } catch (cause) {
      if (cause instanceof ApiError && cause.status === 401) {
        await refresh();
        toast.error('Сесія завершилася — увійдіть знову.');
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
    try {
      const initiated = await api.post<PaymentInitiatedView>(
        `/orders/${order.id}/payments`,
      );
      setPayment(initiated);
      if (initiated.method === 'POST' && initiated.formFields) {
        submitWayForPay(initiated);
      } else {
        toast.success('Платіж ініційовано');
      }
    } catch (cause) {
      toast.reportError(cause, 'Не вдалося здійснити оплату');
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
            {payment.method === 'POST' ? (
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
          <Button variant="primary" onClick={() => void pay()} className="w-fit">
            <CreditCard className="size-4" aria-hidden />
            Сплатити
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

  if (!user) {
    return (
      <section className="flex max-w-md flex-col gap-4">
        <p className="text-sm text-muted">
          Створіть обліковий запис або увійдіть, щоб завершити замовлення.
        </p>
        <SegmentedControl
          ariaLabel="Створити акаунт або увійти"
          value={authMode}
          onChange={setAuthMode}
          options={[
            { value: 'register', label: 'Створити акаунт' },
            { value: 'login', label: 'Увійти' },
          ]}
        />
        <Input
          type="email"
          autoComplete="email"
          placeholder="Email"
          value={authEmail}
          maxLength={254}
          onChange={(event) => setAuthEmail(event.target.value)}
        />
        <Input
          type="password"
          autoComplete={
            authMode === 'login' ? 'current-password' : 'new-password'
          }
          placeholder="Пароль"
          value={authPassword}
          maxLength={100}
          onChange={(event) => setAuthPassword(event.target.value)}
        />
        <Button
          variant="primary"
          disabled={authSubmitting}
          onClick={() => void authenticate()}
        >
          {authMode === 'login'
            ? 'Увійти та продовжити'
            : 'Створити акаунт та продовжити'}
        </Button>
      </section>
    );
  }

  return (
    <section className="flex max-w-md flex-col gap-4">
      <p className="text-sm text-muted">Ви увійшли як {user.email}</p>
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
          placeholder="Місто"
          value={city}
          maxLength={200}
          onChange={(event) => setCity(event.target.value)}
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        Вулиця
        <Input
          placeholder="Вулиця"
          value={street}
          maxLength={200}
          onChange={(event) => setStreet(event.target.value)}
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        Поштовий індекс
        <Input
          placeholder="Поштовий індекс"
          value={postalCode}
          maxLength={20}
          onChange={(event) => setPostalCode(event.target.value)}
        />
      </label>
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted">Разом</span>
        <span className="font-semibold tabular-nums">
          {formatMinor(subtotalMinor)}
        </span>
      </div>
      <Button variant="primary" disabled={placing} onClick={() => void placeOrder()}>
        <CheckCircle2 className="size-4" aria-hidden />
        {placing ? 'Оформлення…' : 'Оформити замовлення'}
      </Button>
    </section>
  );
}

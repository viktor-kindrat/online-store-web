'use client';

import { ArrowLeft, ArrowRight, ImageOff, ShoppingBag, Trash2 } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { Button, buttonClasses } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import {
  exceedsSubtotalLimit,
  useOrderLimits,
} from '@/features/checkout/order-limits';
import { formatMinor } from '@/lib/utils/money';
import { mediaUrl } from '@/lib/utils/media';
import { OrderLimitNotice } from './order-limit-notice';
import { maxLineQuantity, useCart } from './cart-store';
import { useCartStock } from './use-cart-stock';

export function CartView() {
  const { lines, count, subtotalMinor, ready, setQuantity, removeItem } = useCart();
  const limits = useOrderLimits();
  const overLimit = exceedsSubtotalLimit(subtotalMinor, limits);
  const stock = useCartStock(lines);
  const overStock = lines.some(
    (line) => line.quantity > (stock.get(line.productId) ?? Infinity),
  );

  if (!ready) {
    return (
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="flex flex-col divide-y divide-border">
          {Array.from({ length: 3 }, (_, index) => (
            <div key={index} className="flex items-center gap-4 py-4">
              <Skeleton className="size-20" />
              <Skeleton className="h-4 flex-1" />
              <Skeleton className="h-10 w-20" />
            </div>
          ))}
        </div>
        <Skeleton className="h-40 w-full rounded-xl" />
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border px-6 py-14 text-center">
        <ShoppingBag className="size-8 text-muted" aria-hidden />
        <p className="font-medium">Ваш кошик порожній</p>
        <p className="max-w-sm text-sm text-muted">
          Додайте товари з каталогу, і вони з&apos;являться тут.
        </p>
        <Link href="/" className={`${buttonClasses({ variant: 'secondary' })} mt-2`}>
          Перейти до каталогу
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
      <section aria-label="Товари в кошику" className="flex flex-col gap-4">
        <ul className="flex flex-col divide-y divide-border border-y border-border">
          {lines.map((line) => {
            const src = mediaUrl(line.imageUrl);
            const href = `/products/${line.productId}`;
            const orderMax = maxLineQuantity(line.maxPerOrder);
            const available = stock.get(line.productId) ?? Infinity;
            const lineMax = Math.min(orderMax, available);
            return (
              <li key={line.productId} className="flex gap-4 py-4">
                <Link
                  href={href}
                  tabIndex={-1}
                  aria-hidden
                  className="relative size-20 shrink-0 overflow-hidden rounded-control border border-border bg-surface-muted"
                >
                  {src ? (
                    <Image src={src} alt="" fill unoptimized sizes="80px" className="object-cover" />
                  ) : (
                    <span className="flex h-full w-full items-center justify-center text-muted">
                      <ImageOff className="size-5" aria-hidden />
                    </span>
                  )}
                </Link>
                <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-center">
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <Link href={href} className="font-medium hover:underline">
                      {line.name}
                    </Link>
                    <span className="text-sm text-muted tabular-nums">
                      {formatMinor(line.unitPriceMinor)} за шт.
                    </span>
                    {line.quantity > available ? (
                      <span role="alert" className="text-xs text-danger-text">
                        {available > 0
                          ? `На складі лише ${available} шт. Зменште кількість`
                          : 'Немає в наявності. Видаліть товар з кошика'}
                      </span>
                    ) : line.quantity >= lineMax ? (
                      <span className="text-xs text-muted">
                        {available < orderMax
                          ? `На складі лише ${available} шт.`
                          : `Не більше ${orderMax} шт. в одному замовленні`}
                      </span>
                    ) : null}
                  </div>
                  <div className="flex items-center gap-3">
                    <Input
                      type="number"
                      inputMode="numeric"
                      min={1}
                      max={Math.max(1, lineMax)}
                      disabled={available <= 0}
                      value={line.quantity}
                      aria-label={`Кількість: ${line.name}`}
                      onChange={(event) =>
                        setQuantity(
                          line.productId,
                          Math.min(lineMax, Number(event.target.value)),
                        )
                      }
                      className="w-20"
                    />
                    <span className="min-w-24 flex-1 text-right font-semibold tabular-nums sm:flex-none">
                      {formatMinor(line.unitPriceMinor * line.quantity)}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeItem(line.productId)}
                      aria-label={`Видалити «${line.name}» з кошика`}
                      title="Видалити"
                      className="flex size-10 shrink-0 items-center justify-center rounded-control text-muted transition-colors hover:bg-danger-soft hover:text-danger-text"
                    >
                      <Trash2 className="size-4" aria-hidden />
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
        <Link
          href="/"
          className="inline-flex w-fit items-center gap-1.5 text-sm text-muted hover:text-foreground hover:underline"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Продовжити покупки
        </Link>
      </section>

      <aside
        aria-label="Підсумок замовлення"
        className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-5 shadow-[var(--shadow-1)] lg:sticky lg:top-24"
      >
        <h2 className="text-lg font-semibold">Підсумок</h2>
        <dl className="flex flex-col gap-2 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-muted">Товари ({count})</dt>
            <dd className="tabular-nums">{formatMinor(subtotalMinor)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted">Доставка</dt>
            <dd className="text-muted">розраховується далі</dd>
          </div>
          <div className="mt-2 flex justify-between gap-4 border-t border-border pt-3 text-base">
            <dt className="font-semibold">Разом</dt>
            <dd className="font-semibold tabular-nums">{formatMinor(subtotalMinor)}</dd>
          </div>
        </dl>
        {overLimit && limits ? (
          <OrderLimitNotice maxSubtotalMinor={limits.maxSubtotalMinor} />
        ) : null}
        {overLimit || overStock ? (
          <Button variant="primary" size="lg" disabled className="w-full">
            Оформити замовлення
            <ArrowRight className="size-4" aria-hidden />
          </Button>
        ) : (
          <Link
            href="/checkout"
            className={buttonClasses({ variant: 'primary', size: 'lg', className: 'w-full' })}
          >
            Оформити замовлення
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        )}
      </aside>
    </div>
  );
}

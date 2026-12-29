import { ImageOff } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { DeliveryMethodName } from '@/features/delivery/use-delivery-methods';
import type { AdminOrderView, OrderItemView } from '@/lib/api/types';
import { mediaUrl } from '@/lib/utils/media';
import { formatMinor } from '@/lib/utils/money';
import { CustomerDetailsCard } from './customer-details-card';
import { DetailsSection } from './details-section';

const DATE_FORMAT = new Intl.DateTimeFormat('uk-UA', {
  dateStyle: 'medium',
  timeStyle: 'short',
});

function OrderItemRow({ item }: { item: OrderItemView }) {
  const src = mediaUrl(item.imageUrl);
  return (
    <li className="flex items-center gap-3 py-2.5">
      <span className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-control border border-border bg-surface-muted text-muted">
        {src ? (
          <Image src={src} alt="" fill unoptimized sizes="48px" className="object-cover" />
        ) : (
          <ImageOff className="size-4" aria-hidden />
        )}
      </span>
      <div className="flex min-w-0 flex-1 flex-col">
        <Link
          href={`/products/${item.productId}`}
          className="truncate font-medium hover:underline"
        >
          {item.productName}
        </Link>
        <span className="text-xs text-muted tabular-nums">
          {item.quantity} × {formatMinor(item.unitPriceMinor)}
        </span>
      </div>
      <span className="font-medium tabular-nums">{formatMinor(item.lineTotalMinor)}</span>
    </li>
  );
}

function SummaryLine({
  label,
  value,
  emphasized = false,
}: {
  label: string;
  value: string;
  emphasized?: boolean;
}) {
  return (
    <div
      className={`flex justify-between gap-4 ${emphasized ? 'border-t border-border pt-2 font-semibold' : 'text-muted'}`}
    >
      <dt>{label}</dt>
      <dd className="tabular-nums">{value}</dd>
    </div>
  );
}

function OrderItemsSection({ order }: { order: AdminOrderView }) {
  return (
    <DetailsSection title={`Позиції (${order.items.length})`}>
      <ul className="-my-2.5 divide-y divide-border">
        {order.items.map((item) => (
          <OrderItemRow key={item.productId} item={item} />
        ))}
      </ul>
      <dl className="flex flex-col gap-1.5 border-t border-border pt-3 text-sm">
        <SummaryLine label="Товари" value={formatMinor(order.subtotalMinor)} />
        {order.discountMinor > 0 ? (
          <SummaryLine label="Знижка" value={`−${formatMinor(order.discountMinor)}`} />
        ) : null}
        <SummaryLine label="Доставка" value={formatMinor(order.deliveryFeeMinor)} />
        <SummaryLine label="Разом" value={formatMinor(order.totalMinor)} emphasized />
      </dl>
    </DetailsSection>
  );
}

function DeliverySection({ order }: { order: AdminOrderView }) {
  const { city, street, postalCode, branch } = order.shippingAddress;
  const addressParts = [street, city, postalCode, branch].filter(Boolean);
  return (
    <DetailsSection title="Доставка">
      <dl className="flex flex-col gap-2 text-sm">
        <div>
          <dt className="text-xs text-muted">Спосіб</dt>
          <dd>
            <DeliveryMethodName code={order.deliveryMethod} />
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted">Адреса</dt>
          <dd>{addressParts.length > 0 ? addressParts.join(', ') : 'Самовивіз'}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted">Оформлено</dt>
          <dd>
            <time dateTime={order.createdAt}>
              {DATE_FORMAT.format(new Date(order.createdAt))}
            </time>
          </dd>
        </div>
      </dl>
    </DetailsSection>
  );
}

export function AdminOrderDetails({ order }: { order: AdminOrderView }) {
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,20rem)]">
      <OrderItemsSection order={order} />
      <div className="flex flex-col gap-4">
        <CustomerDetailsCard customerId={order.customerId} />
        <DeliverySection order={order} />
      </div>
    </div>
  );
}

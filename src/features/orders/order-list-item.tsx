import type { ReactNode } from 'react';
import { Badge, orderStatusTone } from '@/components/ui/badge';
import type { OrderView } from '@/lib/api/types';
import { formatMinor } from '@/lib/utils/money';
import { orderStatusLabel } from '@/lib/utils/labels';
import { pluralizeProducts } from '@/lib/utils/plural';
import { OrderItemsPreview } from './order-items-preview';

const DATE_FORMAT = new Intl.DateTimeFormat('uk-UA', {
  dateStyle: 'medium',
  timeStyle: 'short',
});

function totalQuantity(order: OrderView): number {
  return order.items.reduce((sum, item) => sum + item.quantity, 0);
}

export function OrderListItem({
  order,
  actions,
}: {
  order: OrderView;
  actions?: ReactNode;
}) {
  return (
    <article className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-4 shadow-[var(--shadow-1)] sm:p-5">
      <header className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-semibold tracking-tight tabular-nums">
              Замовлення {order.number}
            </h2>
            <Badge tone={orderStatusTone(order.status)}>
              {orderStatusLabel(order.status)}
            </Badge>
          </div>
          <p className="text-sm text-muted">
            <time dateTime={order.createdAt}>
              {DATE_FORMAT.format(new Date(order.createdAt))}
            </time>
            {' · '}
            {pluralizeProducts(totalQuantity(order))}
          </p>
        </div>
        <p className="text-lg font-semibold tabular-nums">
          {formatMinor(order.totalMinor)}
        </p>
      </header>
      <OrderItemsPreview items={order.items} />
      {actions ? (
        <footer className="flex flex-wrap justify-end gap-2 border-t border-border pt-3">
          {actions}
        </footer>
      ) : null}
    </article>
  );
}

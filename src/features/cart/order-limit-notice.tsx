import { CircleAlert } from 'lucide-react';
import type { ReactNode } from 'react';
import { formatMinor } from '@/lib/utils/money';

export function OrderLimitNotice({
  maxSubtotalMinor,
}: {
  maxSubtotalMinor: number;
}): ReactNode {
  return (
    <p
      role="alert"
      className="flex gap-2 rounded-control bg-danger-soft p-3 text-sm text-danger-text"
    >
      <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
      <span>
        Сума товарів перевищує максимальну для одного замовлення —{' '}
        <span className="font-semibold tabular-nums">
          {formatMinor(maxSubtotalMinor)}
        </span>
        . Зменште кількість або розділіть покупку на кілька замовлень.
      </span>
    </p>
  );
}

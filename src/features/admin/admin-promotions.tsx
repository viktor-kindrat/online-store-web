'use client';

import { Plus } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { buttonClasses } from '@/components/ui/button';
import { TableRowsSkeleton } from '@/components/ui/skeleton';
import { useToast } from '@/components/ui/toast';
import type { Promotion } from '@/lib/api/types';
import { formatMinor } from '@/lib/utils/money';
import { discountTypeLabel } from '@/lib/utils/labels';
import { promotionsApi } from './promotions/promotions-api';

export function AdminPromotions() {
  const toast = useToast();
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    promotionsApi
      .listPromotions()
      .then((loaded) => {
        if (active) {
          setPromotions(loaded);
        }
      })
      .catch((cause: unknown) => {
        if (active) {
          toast.reportError(cause, 'Не вдалося завантажити промокоди');
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [toast]);

  return (
    <section className="flex flex-col gap-6">
      <div>
        <Link
          href="/admin/promotions/new"
          className={buttonClasses({ variant: 'secondary', className: 'w-fit' })}
        >
          <Plus className="size-4" aria-hidden />
          Новий промокод
        </Link>
      </div>

      {loading ? (
        <TableRowsSkeleton rows={5} cols={5} />
      ) : (
        <table className="w-full text-left text-sm">
          <thead className="text-muted">
            <tr>
              <th className="py-2">Код</th>
              <th>Тип</th>
              <th className="pl-6 text-right">Значення</th>
              <th className="pl-6 text-right">Мін. сума</th>
              <th className="pl-6 text-right">Ліміт</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {promotions.map((promotion) => (
              <tr key={promotion.id}>
                <td className="py-2 font-mono">{promotion.code}</td>
                <td>{discountTypeLabel(promotion.discountType)}</td>
                <td className="pl-6 text-right tabular-nums">
                  {promotion.discountType === 'PERCENTAGE'
                    ? `${promotion.value}%`
                    : formatMinor(promotion.value)}
                </td>
                <td className="pl-6 text-right tabular-nums">
                  {formatMinor(promotion.minOrderMinor)}
                </td>
                <td className="pl-6 text-right tabular-nums">
                  {promotion.usageLimit}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}

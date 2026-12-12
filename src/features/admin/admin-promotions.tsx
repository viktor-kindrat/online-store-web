'use client';

import { Plus } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Badge, discountTypeTone } from '@/components/ui/badge';
import { buttonClasses } from '@/components/ui/button';
import { Table, TableSkeleton, Tbody, Td, Th, Thead, Tr } from '@/components/ui/table';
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
        <TableSkeleton
          rows={5}
          columns={[
            { header: 'Код', cell: 'h-4 w-28' },
            { header: 'Тип', cell: 'h-5 w-16 rounded-full' },
            { header: 'Значення', align: 'right', cell: 'h-4 w-12' },
            { header: 'Мін. сума', align: 'right', cell: 'h-4 w-16' },
            { header: 'Ліміт', align: 'right', cell: 'h-4 w-12' },
          ]}
        />
      ) : (
        <Table>
          <Thead>
            <Tr>
              <Th>Код</Th>
              <Th>Тип</Th>
              <Th align="right">Значення</Th>
              <Th align="right">Мін. сума</Th>
              <Th align="right">Ліміт</Th>
            </Tr>
          </Thead>
          <Tbody>
            {promotions.map((promotion) => (
              <Tr key={promotion.id}>
                <Td className="font-mono">{promotion.code}</Td>
                <Td>
                  <Badge tone={discountTypeTone(promotion.discountType)}>
                    {discountTypeLabel(promotion.discountType)}
                  </Badge>
                </Td>
                <Td numeric>
                  {promotion.discountType === 'PERCENTAGE'
                    ? `${promotion.value}%`
                    : formatMinor(promotion.value)}
                </Td>
                <Td numeric>{formatMinor(promotion.minOrderMinor)}</Td>
                <Td numeric>{promotion.usageLimit}</Td>
              </Tr>
            ))}
          </Tbody>
        </Table>
      )}
    </section>
  );
}

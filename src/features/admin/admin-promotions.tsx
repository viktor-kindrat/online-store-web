'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { useToast } from '@/components/ui/toast';
import { api } from '@/lib/api/client';
import type { DiscountType, Promotion } from '@/lib/api/types';
import { formatMinor } from '@/lib/utils/money';
import { discountTypeLabel } from '@/lib/utils/labels';

export function AdminPromotions() {
  const toast = useToast();
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [code, setCode] = useState('');
  const [discountType, setDiscountType] = useState<DiscountType>('PERCENTAGE');
  const [value, setValue] = useState('10');
  const [minOrderMinor, setMinOrderMinor] = useState('0');
  const [usageLimit, setUsageLimit] = useState('100');
  const [expiresAt, setExpiresAt] = useState('2030-01-01');

  async function reload(): Promise<void> {
    const data = await api
      .get<Promotion[]>('/admin/promotions')
      .catch(() => null);
    if (data) {
      setPromotions(data);
    }
  }

  useEffect(() => {
    let active = true;
    api
      .get<Promotion[]>('/admin/promotions')
      .then((loaded) => {
        if (active) {
          setPromotions(loaded);
        }
      })
      .catch((cause: unknown) => {
        if (active) {
          toast.reportError(cause, 'Не вдалося завантажити промокоди');
        }
      });
    return () => {
      active = false;
    };
  }, [toast]);

  async function create(): Promise<void> {
    await toast.run(
      async () => {
        await api.post<Promotion>('/admin/promotions', {
          code,
          discountType,
          value: Number(value),
          minOrderMinor: Number(minOrderMinor),
          usageLimit: Number(usageLimit),
          expiresAt: new Date(expiresAt).toISOString(),
        });
        setCode('');
        await reload();
      },
      { success: 'Промокод створено', error: 'Не вдалося створити промокод' },
    );
  }

  return (
    <section className="flex flex-col gap-6">
      <div className="flex max-w-4xl flex-wrap items-end gap-3">
        <Input
          placeholder="КОД"
          value={code}
          onChange={(event) => setCode(event.target.value)}
          className="w-32"
        />
        <SegmentedControl
          ariaLabel="Тип знижки"
          value={discountType}
          onChange={setDiscountType}
          options={[
            { value: 'PERCENTAGE', label: discountTypeLabel('PERCENTAGE') },
            { value: 'FIXED_AMOUNT', label: discountTypeLabel('FIXED_AMOUNT') },
          ]}
        />
        <Input
          type="number"
          placeholder="значення"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          className="w-24"
        />
        <Input
          type="number"
          placeholder="мін. сума (копійки)"
          value={minOrderMinor}
          onChange={(event) => setMinOrderMinor(event.target.value)}
          className="w-32"
        />
        <Input
          type="number"
          placeholder="ліміт використань"
          value={usageLimit}
          onChange={(event) => setUsageLimit(event.target.value)}
          className="w-28"
        />
        <Input
          type="date"
          value={expiresAt}
          onChange={(event) => setExpiresAt(event.target.value)}
        />
        <Button onClick={() => void create()}>Створити</Button>
      </div>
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
    </section>
  );
}

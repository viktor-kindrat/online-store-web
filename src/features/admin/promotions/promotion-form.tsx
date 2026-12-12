'use client';

import { Plus, X } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SegmentedControl } from '@/components/ui/segmented-control';
import type { DiscountType } from '@/lib/api/types';
import { discountTypeLabel } from '@/lib/utils/labels';

export interface PromotionFormValues {
  code: string;
  discountType: DiscountType;
  value: number;
  minOrderMinor: number;
  usageLimit: number;
  expiresAt: string;
}

export const EMPTY_PROMOTION: PromotionFormValues = {
  code: '',
  discountType: 'PERCENTAGE',
  value: 10,
  minOrderMinor: 0,
  usageLimit: 100,
  expiresAt: '2030-01-01',
};

const MAX_ORDER_SUBTOTAL_MINOR = 500_000_000;

const MAX_VALUE_BY_TYPE: Record<DiscountType, number> = {
  PERCENTAGE: 100,
  FIXED_AMOUNT: MAX_ORDER_SUBTOTAL_MINOR,
};

function isIntegerInRange(raw: string, min: number, max: number): boolean {
  const parsed = Number(raw);
  return Number.isInteger(parsed) && parsed >= min && parsed <= max;
}

interface PromotionFormProps {
  initialValues: PromotionFormValues;
  submitting: boolean;
  onSubmit: (values: PromotionFormValues) => void;
  onCancel: () => void;
}

export function PromotionForm({
  initialValues,
  submitting,
  onSubmit,
  onCancel,
}: PromotionFormProps): ReactNode {
  const [code, setCode] = useState(initialValues.code);
  const [discountType, setDiscountType] = useState<DiscountType>(
    initialValues.discountType,
  );
  const [value, setValue] = useState(String(initialValues.value));
  const [minOrderMinor, setMinOrderMinor] = useState(
    String(initialValues.minOrderMinor),
  );
  const [usageLimit, setUsageLimit] = useState(String(initialValues.usageLimit));
  const [expiresAt, setExpiresAt] = useState(initialValues.expiresAt);
  const [localError, setLocalError] = useState<string | null>(null);
  const maxValue = MAX_VALUE_BY_TYPE[discountType];

  function handleSubmit(): void {
    if (code.trim().length === 0) {
      setLocalError('Код промокоду обовʼязковий.');
      return;
    }
    if (!isIntegerInRange(value, 1, maxValue)) {
      setLocalError(
        discountType === 'PERCENTAGE'
          ? 'Відсоток знижки — ціле число від 1 до 100.'
          : `Сума знижки — від 1 до ${maxValue} копійок.`,
      );
      return;
    }
    if (!isIntegerInRange(minOrderMinor, 0, MAX_ORDER_SUBTOTAL_MINOR)) {
      setLocalError(
        `Мінімальна сума замовлення — від 0 до ${MAX_ORDER_SUBTOTAL_MINOR} копійок.`,
      );
      return;
    }
    setLocalError(null);
    onSubmit({
      code: code.trim().toUpperCase(),
      discountType,
      value: Number(value),
      minOrderMinor: Number(minOrderMinor),
      usageLimit: Number(usageLimit),
      expiresAt,
    });
  }

  return (
    <div className="flex max-w-xl flex-col gap-5">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="promo-code" className="text-sm text-muted">
          Код <span className="text-danger">*</span>
        </label>
        <Input
          id="promo-code"
          placeholder="НАПРИКЛАД, WELCOME10"
          value={code}
          maxLength={40}
          onChange={(event) => setCode(event.target.value)}
          className="w-56 font-mono uppercase"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <span className="text-sm text-muted">Тип знижки</span>
        <SegmentedControl
          ariaLabel="Тип знижки"
          value={discountType}
          onChange={setDiscountType}
          options={[
            { value: 'PERCENTAGE', label: discountTypeLabel('PERCENTAGE') },
            { value: 'FIXED_AMOUNT', label: discountTypeLabel('FIXED_AMOUNT') },
          ]}
        />
      </div>

      <div className="flex flex-wrap gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="promo-value" className="text-sm text-muted">
            {discountType === 'PERCENTAGE' ? 'Відсоток (%)' : 'Сума (копійки)'}
          </label>
          <Input
            id="promo-value"
            type="number"
            min={1}
            max={maxValue}
            value={value}
            onChange={(event) => setValue(event.target.value)}
            className="w-40"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="promo-min" className="text-sm text-muted">
            Мін. сума замовлення (копійки)
          </label>
          <Input
            id="promo-min"
            type="number"
            min={0}
            max={MAX_ORDER_SUBTOTAL_MINOR}
            value={minOrderMinor}
            onChange={(event) => setMinOrderMinor(event.target.value)}
            className="w-52"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="promo-limit" className="text-sm text-muted">
            Ліміт використань
          </label>
          <Input
            id="promo-limit"
            type="number"
            min={0}
            value={usageLimit}
            onChange={(event) => setUsageLimit(event.target.value)}
            className="w-40"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="promo-expires" className="text-sm text-muted">
            Діє до
          </label>
          <Input
            id="promo-expires"
            type="date"
            value={expiresAt}
            onChange={(event) => setExpiresAt(event.target.value)}
            className="w-44"
          />
        </div>
      </div>

      {localError ? <p className="text-danger">{localError}</p> : null}

      <div className="flex items-center gap-2">
        <Button onClick={handleSubmit} disabled={submitting} className="w-fit">
          <Plus className="size-4" aria-hidden />
          {submitting ? 'Створення…' : 'Створити'}
        </Button>
        <Button
          variant="outline"
          onClick={onCancel}
          disabled={submitting}
          className="w-fit"
        >
          <X className="size-4" aria-hidden />
          Скасувати
        </Button>
      </div>
    </div>
  );
}

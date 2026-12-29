'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, X } from 'lucide-react';
import type { ReactNode } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { SegmentedControl } from '@/components/ui/segmented-control';
import type { DiscountType } from '@/lib/api/types';
import { discountTypeLabel } from '@/lib/utils/labels';
import {
  hryvniaToMinor,
  minorToHryvnia,
  requiredText,
  wholeNumber,
} from '@/lib/validation/fields';

const MAX_ORDER_SUBTOTAL_MINOR = 500_000_000;
const MIN_FIXED_DISCOUNT_MINOR = 1;
const MAX_PERCENTAGE = 100;
const MAX_USAGE_LIMIT = 1_000_000;
const PROMO_CODE_MAX_LENGTH = 50;
const DISCOUNT_TYPES = ['PERCENTAGE', 'FIXED_AMOUNT'] as const satisfies readonly DiscountType[];

function todayIsoDate(): string {
  const now = new Date();
  const offsetMs = now.getTimezoneOffset() * 60_000;
  return new Date(now.getTime() - offsetMs).toISOString().slice(0, 10);
}

const promotionBaseSchema = z.object({
  code: requiredText(PROMO_CODE_MAX_LENGTH).transform((code) => code.toUpperCase()),
  minOrder: hryvniaToMinor(MAX_ORDER_SUBTOTAL_MINOR),
  usageLimit: wholeNumber(1, MAX_USAGE_LIMIT),
  expiresAt: z.iso
    .date('Вкажіть дату завершення')
    .refine((date) => date > todayIsoDate(), 'Дата завершення має бути в майбутньому'),
});

const promotionSchema = z.discriminatedUnion('discountType', [
  promotionBaseSchema.extend({
    discountType: z.literal('PERCENTAGE'),
    value: wholeNumber(1, MAX_PERCENTAGE),
  }),
  promotionBaseSchema.extend({
    discountType: z.literal('FIXED_AMOUNT'),
    value: hryvniaToMinor(MAX_ORDER_SUBTOTAL_MINOR, MIN_FIXED_DISCOUNT_MINOR),
  }),
]);

export type PromotionFormInput = z.input<typeof promotionSchema>;
export type PromotionFormValues = z.output<typeof promotionSchema>;

export const EMPTY_PROMOTION: PromotionFormInput = {
  code: '',
  discountType: 'PERCENTAGE',
  value: 10,
  minOrder: 0,
  usageLimit: 100,
  expiresAt: '2030-01-01',
};

interface PromotionFormProps {
  initialValues: PromotionFormInput;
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
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<PromotionFormInput, unknown, PromotionFormValues>({
    resolver: zodResolver(promotionSchema),
    defaultValues: initialValues,
  });
  const discountType = useWatch({ control, name: 'discountType' });
  const isPercentage = discountType === 'PERCENTAGE';

  return (
    <form
      noValidate
      onSubmit={(event) => void handleSubmit(onSubmit)(event)}
      className="flex max-w-xl flex-col gap-5"
    >
      <FormField label="Код" error={errors.code?.message} required>
        <Input
          placeholder="НАПРИКЛАД, WELCOME10"
          maxLength={PROMO_CODE_MAX_LENGTH}
          aria-invalid={errors.code ? true : undefined}
          className="w-56 font-mono uppercase"
          {...register('code')}
        />
      </FormField>

      <div className="flex flex-col gap-1.5 text-sm">
        <span>Тип знижки</span>
        <Controller
          control={control}
          name="discountType"
          render={({ field }) => (
            <SegmentedControl
              ariaLabel="Тип знижки"
              value={field.value}
              onChange={field.onChange}
              options={DISCOUNT_TYPES.map((type) => ({
                value: type,
                label: discountTypeLabel(type),
              }))}
            />
          )}
        />
      </div>

      <div className="flex flex-wrap gap-4">
        <FormField
          label={isPercentage ? 'Відсоток (%)' : 'Сума (₴)'}
          error={errors.value?.message}
        >
          <Input
            type="number"
            inputMode={isPercentage ? 'numeric' : 'decimal'}
            step={isPercentage ? 1 : 0.01}
            min={isPercentage ? 1 : minorToHryvnia(MIN_FIXED_DISCOUNT_MINOR)}
            max={isPercentage ? MAX_PERCENTAGE : minorToHryvnia(MAX_ORDER_SUBTOTAL_MINOR)}
            aria-invalid={errors.value ? true : undefined}
            className="w-40"
            {...register('value', { valueAsNumber: true })}
          />
        </FormField>
        <FormField label="Мін. сума замовлення (₴)" error={errors.minOrder?.message}>
          <Input
            type="number"
            inputMode="decimal"
            step={0.01}
            min={0}
            max={minorToHryvnia(MAX_ORDER_SUBTOTAL_MINOR)}
            aria-invalid={errors.minOrder ? true : undefined}
            className="w-52"
            {...register('minOrder', { valueAsNumber: true })}
          />
        </FormField>
      </div>

      <div className="flex flex-wrap gap-4">
        <FormField label="Ліміт використань" error={errors.usageLimit?.message}>
          <Input
            type="number"
            inputMode="numeric"
            min={1}
            max={MAX_USAGE_LIMIT}
            aria-invalid={errors.usageLimit ? true : undefined}
            className="w-40"
            {...register('usageLimit', { valueAsNumber: true })}
          />
        </FormField>
        <FormField label="Діє до" error={errors.expiresAt?.message}>
          <Input
            type="date"
            aria-invalid={errors.expiresAt ? true : undefined}
            className="w-44"
            {...register('expiresAt')}
          />
        </FormField>
      </div>

      <div className="flex items-center gap-2">
        <Button type="submit" disabled={submitting} className="w-fit">
          <Plus className="size-4" aria-hidden />
          {submitting ? 'Створення…' : 'Створити'}
        </Button>
        <Button variant="outline" onClick={onCancel} disabled={submitting} className="w-fit">
          <X className="size-4" aria-hidden />
          Скасувати
        </Button>
      </div>
    </form>
  );
}

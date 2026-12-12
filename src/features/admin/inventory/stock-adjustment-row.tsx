'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Check } from 'lucide-react';
import type { ReactNode } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Td, Tr } from '@/components/ui/table';
import { wholeNumber } from '@/lib/validation/fields';

const MAX_ON_HAND = 1_000_000;

const STOCK_BELOW_RESERVED_MESSAGE =
  'Не можна встановити залишок менший за зарезервовану кількість.';

function stockAdjustmentSchema(reserved: number) {
  return z.object({
    onHand: wholeNumber(0, MAX_ON_HAND).min(reserved, STOCK_BELOW_RESERVED_MESSAGE),
  });
}

type StockAdjustment = z.infer<ReturnType<typeof stockAdjustmentSchema>>;

export interface InventoryRow {
  productId: string;
  name: string;
  onHand: number;
  reserved: number;
  available: number;
}

interface StockAdjustmentRowProps {
  row: InventoryRow;
  onSave: (productId: string, onHand: number) => Promise<void>;
}

export function StockAdjustmentRow({ row, onSave }: StockAdjustmentRowProps): ReactNode {
  const formId = `stock-adjustment-${row.productId}`;
  const {
    register,
    handleSubmit,
    formState: { errors, isDirty, isSubmitting },
  } = useForm({
    resolver: zodResolver(stockAdjustmentSchema(row.reserved)),
    defaultValues: { onHand: row.onHand },
  });

  async function save(values: StockAdjustment): Promise<void> {
    await onSave(row.productId, values.onHand);
  }

  return (
    <Tr>
      <Td>{row.name}</Td>
      <Td align="right">
        <form id={formId} noValidate onSubmit={(event) => void handleSubmit(save)(event)}>
          <Input
            type="number"
            inputMode="numeric"
            min={row.reserved}
            max={MAX_ON_HAND}
            aria-label={`Кількість на складі: ${row.name}`}
            aria-invalid={errors.onHand ? true : undefined}
            className="ml-auto w-28 text-right tabular-nums"
            {...register('onHand', { valueAsNumber: true })}
          />
          {errors.onHand ? (
            <span role="alert" className="mt-1 block text-xs text-danger-text">
              {errors.onHand.message}
            </span>
          ) : null}
        </form>
      </Td>
      <Td numeric>{row.reserved}</Td>
      <Td numeric>{row.available}</Td>
      <Td align="right">
        <Button
          size="sm"
          type="submit"
          form={formId}
          disabled={!isDirty || isSubmitting}
          className="ml-auto"
        >
          <Check className="size-4" aria-hidden />
          Зберегти
        </Button>
      </Td>
    </Tr>
  );
}

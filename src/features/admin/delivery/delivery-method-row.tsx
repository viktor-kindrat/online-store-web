'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Check } from 'lucide-react';
import type { ReactNode } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Td, Tr } from '@/components/ui/table';
import type { DeliveryMethod, DeliveryMethodUpdate } from '@/lib/api/types';
import { hryvniaToMinor, minorToHryvnia, requiredText } from '@/lib/validation/fields';

const DELIVERY_METHOD_LIMITS = {
  name: 100,
  maxFeeMinor: 1_000_000,
} as const;

const deliveryMethodSchema = z.object({
  name: requiredText(DELIVERY_METHOD_LIMITS.name),
  fee: hryvniaToMinor(DELIVERY_METHOD_LIMITS.maxFeeMinor),
});

type DeliveryMethodInput = z.input<typeof deliveryMethodSchema>;
type DeliveryMethodValues = z.output<typeof deliveryMethodSchema>;

interface DeliveryMethodRowProps {
  method: DeliveryMethod;
  onSave: (code: DeliveryMethod['code'], update: DeliveryMethodUpdate) => Promise<void>;
}

function FieldError({ id, message }: { id: string; message: string | undefined }) {
  return message ? (
    <span id={id} role="alert" className="mt-1 block text-xs text-danger-text">
      {message}
    </span>
  ) : null;
}

export function DeliveryMethodRow({ method, onSave }: DeliveryMethodRowProps): ReactNode {
  const formId = `delivery-method-${method.code}`;
  const {
    register,
    handleSubmit,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<DeliveryMethodInput, unknown, DeliveryMethodValues>({
    resolver: zodResolver(deliveryMethodSchema),
    defaultValues: { name: method.name, fee: minorToHryvnia(method.feeMinor) },
  });

  async function save(values: DeliveryMethodValues): Promise<void> {
    await onSave(method.code, { name: values.name, feeMinor: values.fee });
  }

  return (
    <Tr>
      <Td className="font-mono text-xs text-muted">{method.code}</Td>
      <Td>
        <form id={formId} noValidate onSubmit={(event) => void handleSubmit(save)(event)}>
          <Input
            maxLength={DELIVERY_METHOD_LIMITS.name}
            aria-label={`Назва способу доставки ${method.code}`}
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={errors.name ? `${formId}-name-error` : undefined}
            className="w-full min-w-48"
            {...register('name')}
          />
          <FieldError id={`${formId}-name-error`} message={errors.name?.message} />
        </form>
      </Td>
      <Td align="right">
        <Input
          form={formId}
          type="number"
          inputMode="decimal"
          step="0.01"
          min={0}
          max={minorToHryvnia(DELIVERY_METHOD_LIMITS.maxFeeMinor)}
          aria-label={`Вартість доставки ${method.code}, гривень`}
          aria-invalid={errors.fee ? true : undefined}
          aria-describedby={errors.fee ? `${formId}-fee-error` : undefined}
          className="ml-auto w-32 text-right tabular-nums"
          {...register('fee', { valueAsNumber: true })}
        />
        <FieldError id={`${formId}-fee-error`} message={errors.fee?.message} />
      </Td>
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

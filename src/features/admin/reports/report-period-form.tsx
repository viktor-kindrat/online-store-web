'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { CalendarRange } from 'lucide-react';
import type { ReactNode } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';

const optionalDate = z.union([z.literal(''), z.iso.date('Невірна дата')]);

const reportPeriodSchema = z
  .object({ from: optionalDate, to: optionalDate })
  .refine((period) => !period.from || !period.to || period.from <= period.to, {
    path: ['to'],
    message: 'Кінцева дата не може бути раніше початкової',
  });

export type ReportPeriod = z.infer<typeof reportPeriodSchema>;

export const ALL_TIME: ReportPeriod = { from: '', to: '' };

export function reportPeriodQuery(period: ReportPeriod): URLSearchParams {
  const query = new URLSearchParams();
  if (period.from) {
    query.set('from', new Date(`${period.from}T00:00:00`).toISOString());
  }
  if (period.to) {
    query.set('to', new Date(`${period.to}T23:59:59.999`).toISOString());
  }
  return query;
}

interface ReportPeriodFormProps {
  submitLabel: string;
  onSubmit: (period: ReportPeriod) => Promise<void> | void;
}

export function ReportPeriodForm({ submitLabel, onSubmit }: ReportPeriodFormProps): ReactNode {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(reportPeriodSchema),
    defaultValues: ALL_TIME,
  });

  return (
    <form
      noValidate
      onSubmit={(event) => void handleSubmit(onSubmit)(event)}
      className="flex flex-wrap items-start gap-3"
    >
      <FormField label="З" error={errors.from?.message}>
        <Input
          type="date"
          aria-invalid={errors.from ? true : undefined}
          {...register('from')}
        />
      </FormField>
      <FormField label="По" error={errors.to?.message}>
        <Input type="date" aria-invalid={errors.to ? true : undefined} {...register('to')} />
      </FormField>
      <Button type="submit" disabled={isSubmitting} className="mt-6">
        <CalendarRange className="size-4" aria-hidden />
        {submitLabel}
      </Button>
    </form>
  );
}

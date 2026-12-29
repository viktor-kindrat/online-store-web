'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState, type ReactNode } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import type { CustomerAddress } from '@/lib/api/types';
import { customersApi } from './customers-api';
import {
  ADDRESS_FIELD_LIMITS,
  addressSchema,
  type AddressFormValues,
} from './profile-schema';

interface AddressFormProps {
  address: CustomerAddress | null;
  onSaved: () => void;
  onCancel: () => void;
}

export function AddressForm({ address, onSaved, onCancel }: AddressFormProps): ReactNode {
  const toast = useToast();
  const [saving, setSaving] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      city: address?.city ?? '',
      street: address?.street ?? '',
      postalCode: address?.postalCode ?? '',
    },
  });

  async function save(values: AddressFormValues): Promise<void> {
    setSaving(true);
    try {
      if (address) {
        await customersApi.updateAddress(address.id, values);
        toast.success('Адресу оновлено');
      } else {
        await customersApi.addAddress(values);
        toast.success('Адресу додано');
      }
      onSaved();
    } catch (cause) {
      toast.reportError(cause, 'Не вдалося зберегти адресу');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      noValidate
      onSubmit={(event) => void handleSubmit(save)(event)}
      className="flex flex-col gap-4"
    >
      <FormField label="Місто" error={errors.city?.message} required>
        <Input
          autoComplete="address-level2"
          maxLength={ADDRESS_FIELD_LIMITS.city}
          aria-invalid={errors.city ? true : undefined}
          {...register('city')}
        />
      </FormField>
      <FormField label="Вулиця" error={errors.street?.message} required>
        <Input
          autoComplete="street-address"
          maxLength={ADDRESS_FIELD_LIMITS.street}
          aria-invalid={errors.street ? true : undefined}
          {...register('street')}
        />
      </FormField>
      <FormField label="Поштовий індекс" error={errors.postalCode?.message} required>
        <Input
          autoComplete="postal-code"
          maxLength={ADDRESS_FIELD_LIMITS.postalCode}
          aria-invalid={errors.postalCode ? true : undefined}
          {...register('postalCode')}
        />
      </FormField>
      <div className="flex items-center justify-end gap-2">
        <Button variant="outline" onClick={onCancel} disabled={saving}>
          Скасувати
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? 'Збереження…' : 'Зберегти'}
        </Button>
      </div>
    </form>
  );
}

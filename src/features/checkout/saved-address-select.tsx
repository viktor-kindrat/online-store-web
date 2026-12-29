'use client';

import type { ReactNode } from 'react';
import { useWatch, type UseFormReturn } from 'react-hook-form';
import { FormField } from '@/components/ui/form-field';
import { Select } from '@/components/ui/select';
import {
  EMPTY_DELIVERY,
  type DeliveryFormInput,
  type DeliveryFormValues,
} from '@/features/checkout/delivery-schema';
import type { CustomerAddress } from '@/lib/api/types';

const OTHER_ADDRESS = '';

interface SavedAddressSelectProps {
  form: UseFormReturn<DeliveryFormInput, unknown, DeliveryFormValues>;
  addresses: readonly CustomerAddress[];
}

export function SavedAddressSelect({
  form,
  addresses,
}: SavedAddressSelectProps): ReactNode {
  const [city, street, postalCode] = useWatch({
    control: form.control,
    name: ['city', 'street', 'postalCode'],
  });
  const selected = addresses.find(
    (address) =>
      address.city === city &&
      address.street === street &&
      address.postalCode === postalCode,
  );

  function select(id: string): void {
    const next = addresses.find((address) => address.id === id) ?? EMPTY_DELIVERY;
    form.setValue('city', next.city);
    form.setValue('street', next.street);
    form.setValue('postalCode', next.postalCode);
    form.clearErrors(['city', 'street', 'postalCode']);
  }

  return (
    <FormField label="Збережена адреса">
      <Select
        fullWidth
        value={selected?.id ?? OTHER_ADDRESS}
        onChange={(event) => select(event.target.value)}
      >
        {addresses.map((address) => (
          <option key={address.id} value={address.id}>
            {address.street}, {address.city}, {address.postalCode}
          </option>
        ))}
        <option value={OTHER_ADDRESS}>Інша адреса</option>
      </Select>
    </FormField>
  );
}

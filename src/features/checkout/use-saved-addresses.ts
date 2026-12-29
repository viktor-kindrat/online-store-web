'use client';

import { useEffect } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import type {
  DeliveryFormInput,
  DeliveryFormValues,
} from '@/features/checkout/delivery-schema';
import type { CustomerAddress } from '@/lib/api/types';
import { useApiResource } from '@/lib/hooks/use-api-resource';

export function useSavedAddresses(
  { getValues, setValue }: UseFormReturn<DeliveryFormInput, unknown, DeliveryFormValues>,
  enabled: boolean,
): readonly CustomerAddress[] {
  const { data } = useApiResource<CustomerAddress[]>(
    enabled ? '/customers/me/addresses' : null,
  );

  useEffect(() => {
    const preferred = data?.[0];
    const addressStarted = getValues(['city', 'street', 'postalCode']).some(Boolean);
    if (!preferred || addressStarted) {
      return;
    }
    setValue('city', preferred.city);
    setValue('street', preferred.street);
    setValue('postalCode', preferred.postalCode);
  }, [data, getValues, setValue]);

  return data ?? [];
}

import { z } from 'zod';
import type { DeliveryMethodCode } from '@/lib/api/types';
import { requiredText } from '@/lib/validation/fields';

export const DELIVERY_FIELD_LIMITS = {
  city: 120,
  street: 200,
  postalCode: 20,
} as const;

const DELIVERY_METHOD_CODES = ['COURIER', 'POSTAL_SERVICE', 'PICKUP'] as const satisfies
  readonly DeliveryMethodCode[];

export const deliverySchema = z.object({
  deliveryMethod: z.enum(DELIVERY_METHOD_CODES, { error: 'Оберіть спосіб доставки' }),
  city: requiredText(DELIVERY_FIELD_LIMITS.city),
  street: requiredText(DELIVERY_FIELD_LIMITS.street),
  postalCode: requiredText(DELIVERY_FIELD_LIMITS.postalCode),
});

export type DeliveryFormInput = z.input<typeof deliverySchema>;
export type DeliveryFormValues = z.output<typeof deliverySchema>;

export const EMPTY_DELIVERY: DeliveryFormInput = {
  deliveryMethod: 'COURIER',
  city: '',
  street: '',
  postalCode: '',
};

import { z } from 'zod';
import type { DeliveryMethodCode } from '@/lib/api/types';
import { optionalText, REQUIRED_MESSAGE } from '@/lib/validation/fields';

export const DELIVERY_FIELD_LIMITS = {
  city: 120,
  street: 200,
  postalCode: 20,
  branch: 120,
} as const;

type DeliveryAddressField = keyof typeof DELIVERY_FIELD_LIMITS;

const DELIVERY_METHOD_CODES = ['COURIER', 'POSTAL_SERVICE', 'PICKUP'] as const satisfies
  readonly DeliveryMethodCode[];

const REQUIRED_ADDRESS_FIELDS: Record<DeliveryMethodCode, readonly DeliveryAddressField[]> = {
  COURIER: ['city', 'street', 'postalCode'],
  POSTAL_SERVICE: ['city', 'branch'],
  PICKUP: [],
};

export const deliverySchema = z
  .object({
    deliveryMethod: z.enum(DELIVERY_METHOD_CODES, { error: 'Оберіть спосіб доставки' }),
    city: optionalText(DELIVERY_FIELD_LIMITS.city),
    street: optionalText(DELIVERY_FIELD_LIMITS.street),
    postalCode: optionalText(DELIVERY_FIELD_LIMITS.postalCode),
    branch: optionalText(DELIVERY_FIELD_LIMITS.branch),
  })
  .superRefine((values, ctx) => {
    for (const field of REQUIRED_ADDRESS_FIELDS[values.deliveryMethod]) {
      if (!values[field]) {
        ctx.addIssue({ code: 'custom', path: [field], message: REQUIRED_MESSAGE });
      }
    }
  });

export type DeliveryFormInput = z.input<typeof deliverySchema>;
export type DeliveryFormValues = z.output<typeof deliverySchema>;

export const EMPTY_DELIVERY: DeliveryFormInput = {
  deliveryMethod: 'COURIER',
  city: '',
  street: '',
  postalCode: '',
  branch: '',
};

import { z } from 'zod';
import { optionalText, requiredText } from '@/lib/validation/fields';

export const PROFILE_FIELD_LIMITS = {
  firstName: 100,
  lastName: 100,
  phone: 30,
} as const;

export const ADDRESS_FIELD_LIMITS = {
  city: 120,
  street: 200,
  postalCode: 20,
} as const;

export const profileSchema = z.object({
  firstName: optionalText(PROFILE_FIELD_LIMITS.firstName),
  lastName: optionalText(PROFILE_FIELD_LIMITS.lastName),
  phone: optionalText(PROFILE_FIELD_LIMITS.phone),
});

export type ProfileFormValues = z.output<typeof profileSchema>;

export const addressSchema = z.object({
  city: requiredText(ADDRESS_FIELD_LIMITS.city),
  street: requiredText(ADDRESS_FIELD_LIMITS.street),
  postalCode: requiredText(ADDRESS_FIELD_LIMITS.postalCode),
});

export type AddressFormValues = z.output<typeof addressSchema>;

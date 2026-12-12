import type { CustomerDetailsView } from '@/lib/api/types';

const REGISTERED_AT_FORMAT = new Intl.DateTimeFormat('uk-UA', { dateStyle: 'medium' });

export function customerFullName(customer: CustomerDetailsView): string | null {
  const name = [customer.firstName, customer.lastName]
    .filter((part): part is string => Boolean(part))
    .join(' ');
  return name || null;
}

export function formatRegisteredAt(customer: CustomerDetailsView): string {
  return REGISTERED_AT_FORMAT.format(new Date(customer.registeredAt));
}

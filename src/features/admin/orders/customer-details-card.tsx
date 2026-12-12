'use client';

import { Mail, Phone, User } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import type { CustomerDetailsView } from '@/lib/api/types';
import { DetailsSection } from './details-section';
import { useCustomerDetails } from './use-customer-details';

function fullName(customer: CustomerDetailsView): string | null {
  const name = [customer.firstName, customer.lastName]
    .filter((part): part is string => Boolean(part))
    .join(' ');
  return name || null;
}

function CustomerContacts({ customer }: { customer: CustomerDetailsView }) {
  return (
    <ul className="flex flex-col gap-2 text-sm">
      <li className="flex items-center gap-2">
        <User className="size-4 shrink-0 text-muted" aria-hidden />
        <span className={fullName(customer) ? 'font-medium' : 'text-muted'}>
          {fullName(customer) ?? "Ім'я не вказано"}
        </span>
      </li>
      <li className="flex items-center gap-2">
        <Mail className="size-4 shrink-0 text-muted" aria-hidden />
        <a href={`mailto:${customer.email}`} className="truncate hover:underline">
          {customer.email}
        </a>
      </li>
      <li className="flex items-center gap-2">
        <Phone className="size-4 shrink-0 text-muted" aria-hidden />
        {customer.phone ? (
          <a href={`tel:${customer.phone}`} className="tabular-nums hover:underline">
            {customer.phone}
          </a>
        ) : (
          <span className="text-muted">Телефон не вказано</span>
        )}
      </li>
    </ul>
  );
}

export function CustomerDetailsCard({ customerId }: { customerId: string }) {
  const state = useCustomerDetails(customerId);
  return (
    <DetailsSection title="Замовник">
      {state.status === 'loading' ? (
        <div className="flex flex-col gap-2.5" aria-busy>
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-4 w-48" />
          <Skeleton className="h-4 w-32" />
        </div>
      ) : null}
      {state.status === 'failed' ? (
        <p className="text-sm text-danger-text">Не вдалося завантажити дані замовника</p>
      ) : null}
      {state.status === 'loaded' ? <CustomerContacts customer={state.customer} /> : null}
    </DetailsSection>
  );
}

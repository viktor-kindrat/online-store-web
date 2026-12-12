'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api/client';
import type { CustomerDetailsView } from '@/lib/api/types';

type SettledCustomerDetails =
  | { status: 'loaded'; customer: CustomerDetailsView }
  | { status: 'failed' };

export type CustomerDetailsState = { status: 'loading' } | SettledCustomerDetails;

const LOADING: CustomerDetailsState = { status: 'loading' };

export function useCustomerDetails(customerId: string): CustomerDetailsState {
  const [settled, setSettled] = useState<{
    customerId: string;
    result: SettledCustomerDetails;
  } | null>(null);

  useEffect(() => {
    let active = true;
    api
      .get<CustomerDetailsView>(`/admin/customers/${customerId}`)
      .then((customer) => {
        if (active) {
          setSettled({ customerId, result: { status: 'loaded', customer } });
        }
      })
      .catch(() => {
        if (active) {
          setSettled({ customerId, result: { status: 'failed' } });
        }
      });
    return () => {
      active = false;
    };
  }, [customerId]);

  return settled?.customerId === customerId ? settled.result : LOADING;
}

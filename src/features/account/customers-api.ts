import { api } from '@/lib/api/client';
import type {
  AddressInput,
  CustomerAddress,
  CustomerProfile,
  UpdateProfileInput,
} from '@/lib/api/types';

export const customersApi = {
  updateProfile: (input: UpdateProfileInput): Promise<CustomerProfile> =>
    api.patch<CustomerProfile>('/customers/me', input),

  addAddress: (input: AddressInput): Promise<CustomerAddress> =>
    api.post<CustomerAddress>('/customers/me/addresses', input),

  updateAddress: (id: string, input: AddressInput): Promise<CustomerAddress> =>
    api.patch<CustomerAddress>(`/customers/me/addresses/${encodeURIComponent(id)}`, input),

  removeAddress: (id: string): Promise<void> =>
    api.del<void>(`/customers/me/addresses/${encodeURIComponent(id)}`),
};

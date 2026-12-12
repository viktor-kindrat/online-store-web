'use client';

import { Skeleton } from '@/components/ui/skeleton';
import type { DeliveryMethod, DeliveryMethodCode } from '@/lib/api/types';
import { useApiResource, type ApiResource } from '@/lib/hooks/use-api-resource';

export function useDeliveryMethods(): ApiResource<DeliveryMethod[]> {
  return useApiResource<DeliveryMethod[]>('/delivery-methods');
}

export function DeliveryMethodName({ code }: { code: DeliveryMethodCode }) {
  const methods = useDeliveryMethods();
  const method = methods.data?.find((candidate) => candidate.code === code);
  if (method) {
    return <>{method.name}</>;
  }
  return methods.loading ? <Skeleton className="inline-block h-4 w-32 align-middle" /> : <>{code}</>;
}

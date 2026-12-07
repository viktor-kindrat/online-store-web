import { api } from '@/lib/api/client';
import type { DiscountType, Promotion } from '@/lib/api/types';

export interface PromotionInput {
  code: string;
  discountType: DiscountType;
  value: number;
  minOrderMinor: number;
  usageLimit: number;
  expiresAt: string;
}

export const promotionsApi = {
  listPromotions: (): Promise<Promotion[]> =>
    api.get<Promotion[]>('/admin/promotions'),

  createPromotion: (input: PromotionInput): Promise<Promotion> =>
    api.post<Promotion>('/admin/promotions', {
      code: input.code,
      discountType: input.discountType,
      value: input.value,
      minOrderMinor: input.minOrderMinor,
      usageLimit: input.usageLimit,
      expiresAt: new Date(input.expiresAt).toISOString(),
    }),
};

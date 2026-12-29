'use client';

import { useRouter } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import { useToast } from '@/components/ui/toast';
import {
  EMPTY_PROMOTION,
  PromotionForm,
  type PromotionFormValues,
} from './promotion-form';
import { promotionsApi } from './promotions-api';

export function PromotionEditor(): ReactNode {
  const router = useRouter();
  const toast = useToast();
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit({ minOrder, ...values }: PromotionFormValues): Promise<void> {
    setSubmitting(true);
    const promotion = { ...values, minOrderMinor: minOrder };
    const ok = await toast.run(() => promotionsApi.createPromotion(promotion), {
      success: 'Промокод створено',
      error: 'Не вдалося створити промокод',
    });
    if (ok) {
      router.push('/admin/promotions');
      router.refresh();
    } else {
      setSubmitting(false);
    }
  }

  return (
    <PromotionForm
      initialValues={EMPTY_PROMOTION}
      submitting={submitting}
      onSubmit={(values) => void handleSubmit(values)}
      onCancel={() => router.push('/admin/promotions')}
    />
  );
}

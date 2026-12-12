import type { Metadata } from 'next';
import { CheckoutView } from '@/features/checkout/checkout-view';

export const metadata: Metadata = { title: 'Оформлення замовлення' };

export default function CheckoutPage() {
  return (
    <>
      <h1 className="mb-6 font-display text-3xl font-semibold tracking-tight">Оформлення замовлення</h1>
      <CheckoutView />
    </>
  );
}

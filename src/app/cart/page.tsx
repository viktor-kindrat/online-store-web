import type { Metadata } from 'next';
import { CartView } from '@/features/cart/cart-view';

export const metadata: Metadata = { title: 'Кошик' };

export default function CartPage() {
  return (
    <>
      <h1 className="mb-6 font-display text-3xl font-semibold tracking-tight">Кошик</h1>
      <CartView />
    </>
  );
}

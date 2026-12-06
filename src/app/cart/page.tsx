import { CartView } from '@/features/cart/cart-view';

export default function CartPage() {
  return (
    <>
      <h1 className="mb-6 font-display text-3xl font-semibold tracking-tight">Кошик</h1>
      <CartView />
    </>
  );
}

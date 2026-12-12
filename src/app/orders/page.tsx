import type { Metadata } from 'next';
import { OrdersView } from '@/features/orders/orders-view';

export const metadata: Metadata = { title: 'Історія замовлень' };

export default function OrdersPage() {
  return (
    <>
      <h1 className="mb-6 font-display text-3xl font-semibold tracking-tight">Історія замовлень</h1>
      <OrdersView />
    </>
  );
}

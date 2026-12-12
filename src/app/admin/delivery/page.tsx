import { AdminDeliveryMethods } from '@/features/admin/delivery/admin-delivery-methods';

export default function AdminDeliveryPage() {
  return (
    <>
      <h1 className="mb-6 text-2xl font-semibold">Доставка</h1>
      <AdminDeliveryMethods />
    </>
  );
}

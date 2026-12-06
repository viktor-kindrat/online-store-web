import { ProductEditor } from '@/features/admin/products/product-editor';

export default function NewProductPage() {
  return (
    <>
      <h1 className="mb-6 text-2xl font-semibold">Новий товар</h1>
      <ProductEditor />
    </>
  );
}

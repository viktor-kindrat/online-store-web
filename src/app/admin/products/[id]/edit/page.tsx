import { ProductEditor } from '@/features/admin/products/product-editor';

export default async function EditProductPage({
  params,
}: PageProps<'/admin/products/[id]/edit'>) {
  const { id } = await params;
  return (
    <>
      <h1 className="mb-6 text-2xl font-semibold">Редагувати товар</h1>
      <ProductEditor productId={id} />
    </>
  );
}

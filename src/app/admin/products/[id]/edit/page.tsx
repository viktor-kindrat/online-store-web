import { Suspense } from 'react';
import { ProductEditor } from '@/features/admin/products/product-editor';
import { Skeleton } from '@/components/ui/skeleton';

function EditFormFallback() {
  return (
    <div className="flex max-w-3xl flex-col gap-4">
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-40 w-full" />
      <Skeleton className="h-10 w-48" />
    </div>
  );
}

async function EditProductContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ProductEditor productId={id} />;
}

export default function EditProductPage({
  params,
}: PageProps<'/admin/products/[id]/edit'>) {
  return (
    <>
      <h1 className="mb-6 text-2xl font-semibold">Редагувати товар</h1>
      <Suspense fallback={<EditFormFallback />}>
        <EditProductContent params={params} />
      </Suspense>
    </>
  );
}

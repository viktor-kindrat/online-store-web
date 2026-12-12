'use client';

import { Archive, Pencil, Plus } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { LoadFailed } from '@/components/feedback/load-failed';
import { Badge, productStatusTone } from '@/components/ui/badge';
import { Button, buttonClasses } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Pagination } from '@/components/ui/pagination';
import { SearchInput } from '@/components/ui/search-input';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableSkeleton, Tbody, Td, Th, Thead, Tr } from '@/components/ui/table';
import { useToast } from '@/components/ui/toast';
import type { Product, StockBalanceView } from '@/lib/api/types';
import { errorMessage } from '@/lib/utils/errors';
import { formatMinor } from '@/lib/utils/money';
import { productStatusLabel } from '@/lib/utils/labels';
import { catalogApi } from './products/products-api';
import { useAdminProductPage } from './products/use-admin-product-page';

const ADMIN_PRODUCTS_PAGE_SIZE = 20;

export function AdminProductsSkeleton() {
  return (
    <TableSkeleton
      rows={8}
      columns={[
        { header: 'Назва', cell: 'h-4 w-44' },
        { header: 'Ціна', align: 'right', cell: 'h-4 w-20' },
        { header: 'Доступно', align: 'right', cell: 'h-4 w-10' },
        { header: 'Статус', cell: 'h-5 w-20 rounded-full' },
        { header: 'Дії', align: 'right', cell: 'h-8 w-52 rounded-control' },
      ]}
    />
  );
}

function AvailableStock({
  balance,
  loading,
}: {
  balance: StockBalanceView | undefined;
  loading: boolean;
}) {
  if (balance) {
    return (
      <span className={balance.available === 0 ? 'text-danger-text' : ''}>
        {balance.available}
      </span>
    );
  }
  return loading ? <Skeleton className="ml-auto h-4 w-8" /> : <span className="text-muted">—</span>;
}

export function AdminProducts() {
  const toast = useToast();
  const { search, products, stock, stockByProductId, setSearch, setPage } =
    useAdminProductPage(ADMIN_PRODUCTS_PAGE_SIZE);
  const [pendingDelete, setPendingDelete] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function confirmDelete(): Promise<void> {
    if (!pendingDelete) {
      return;
    }
    setDeleting(true);
    const ok = await toast.run(() => catalogApi.archiveProduct(pendingDelete.id), {
      success: 'Товар архівовано',
      error: 'Не вдалося архівувати товар',
    });
    if (ok) {
      setPendingDelete(null);
      products.reload();
    }
    setDeleting(false);
  }

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SearchInput
          value={search}
          onSearch={setSearch}
          placeholder="Пошук за назвою"
          ariaLabel="Пошук товарів"
          className="max-w-sm"
        />
        <Link href="/admin/products/new" className={buttonClasses({ variant: 'secondary' })}>
          <Plus className="size-4" aria-hidden />
          Новий товар
        </Link>
      </div>

      {products.data === null ? (
        products.loading ? (
          <AdminProductsSkeleton />
        ) : (
          <LoadFailed
            message={errorMessage(products.error, 'Не вдалося завантажити товари')}
            onRetry={products.reload}
          />
        )
      ) : products.data.total === 0 ? (
        <p className="text-muted">
          {search ? `Товарів за запитом «${search}» не знайдено.` : 'Товарів ще немає.'}
        </p>
      ) : (
        <>
          <Table>
            <Thead>
              <Tr>
                <Th>Назва</Th>
                <Th align="right">Ціна</Th>
                <Th align="right">Доступно</Th>
                <Th>Статус</Th>
                <Th align="right">Дії</Th>
              </Tr>
            </Thead>
            <Tbody>
              {products.data.items.map((product) => (
                <Tr key={product.id}>
                  <Td>{product.name}</Td>
                  <Td numeric className="font-semibold">
                    {formatMinor(product.priceMinor)}
                  </Td>
                  <Td numeric>
                    <AvailableStock
                      balance={stockByProductId.get(product.id)}
                      loading={stock.loading}
                    />
                  </Td>
                  <Td>
                    <Badge tone={productStatusTone(product.status)}>
                      {productStatusLabel(product.status)}
                    </Badge>
                  </Td>
                  <Td align="right">
                    <div className="flex justify-end gap-2">
                      <Link
                        href={`/admin/products/${product.id}/edit`}
                        className={buttonClasses({ variant: 'outline', size: 'sm' })}
                      >
                        <Pencil className="size-4" aria-hidden />
                        Редагувати
                      </Link>
                      {product.status === 'ARCHIVED' ? null : (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setPendingDelete(product)}
                        >
                          <Archive className="size-4" aria-hidden />
                          Архівувати
                        </Button>
                      )}
                    </div>
                  </Td>
                </Tr>
              ))}
            </Tbody>
          </Table>
          <Pagination
            page={products.data.page}
            totalPages={products.data.totalPages}
            disabled={products.loading}
            onPageChange={setPage}
          />
        </>
      )}

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Архівувати товар?"
        description={
          pendingDelete ? (
            <>
              «{pendingDelete.name}» зникне з вітрини. Повернути товар можна, змінивши
              його статус у редакторі.
            </>
          ) : null
        }
        confirmLabel="Архівувати"
        destructive
        loading={deleting}
        onConfirm={() => void confirmDelete()}
        onCancel={() => {
          if (!deleting) {
            setPendingDelete(null);
          }
        }}
      />
    </section>
  );
}

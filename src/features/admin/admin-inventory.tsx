'use client';

import { LoadFailed } from '@/components/feedback/load-failed';
import { Pagination } from '@/components/ui/pagination';
import { SearchInput } from '@/components/ui/search-input';
import { Table, TableSkeleton, Tbody, Th, Thead, Tr } from '@/components/ui/table';
import { useToast } from '@/components/ui/toast';
import { api } from '@/lib/api/client';
import type { Product, StockBalanceView } from '@/lib/api/types';
import { errorMessage } from '@/lib/utils/errors';
import { StockAdjustmentRow, type InventoryRow } from './inventory/stock-adjustment-row';
import { useAdminProductPage } from './products/use-admin-product-page';

const INVENTORY_PAGE_SIZE = 20;

function inventoryRow(product: Product, balance: StockBalanceView | undefined): InventoryRow {
  return {
    productId: product.id,
    name: product.name,
    onHand: balance?.onHand ?? 0,
    reserved: balance?.reserved ?? 0,
    available: balance?.available ?? 0,
  };
}

export function AdminInventorySkeleton() {
  return (
    <TableSkeleton
      rows={8}
      columns={[
        { header: 'Товар', cell: 'h-4 w-40' },
        { header: 'На складі', align: 'right', cell: 'h-10 w-28 rounded-control' },
        { header: 'Зарезервовано', align: 'right', cell: 'h-4 w-10' },
        { header: 'Доступно', align: 'right', cell: 'h-4 w-10' },
        { header: 'Дія', align: 'right', cell: 'h-8 w-28 rounded-control' },
      ]}
    />
  );
}

export function AdminInventory() {
  const toast = useToast();
  const { search, products, stock, stockByProductId, setSearch, setPage } =
    useAdminProductPage(INVENTORY_PAGE_SIZE);

  async function save(productId: string, onHand: number): Promise<void> {
    const saved = await toast.run(
      () => api.post<void>('/admin/inventory/adjustments', { productId, onHand }),
      { success: 'Залишок оновлено', error: 'Не вдалося оновити залишок' },
    );
    if (saved) {
      stock.reload();
    }
  }

  const failure = products.error ?? stock.error;
  const list = products.data;

  return (
    <section className="flex flex-col gap-6">
      <p className="max-w-prose text-sm text-muted">
        Відредагуйте кількість на складі прямо у списку та збережіть зміни по
        кожному товару. Залишок не може бути меншим за зарезервовану кількість.
      </p>
      <SearchInput
        value={search}
        onSearch={setSearch}
        placeholder="Пошук за назвою"
        ariaLabel="Пошук товарів на складі"
        className="max-w-sm"
      />
      {list === null || (stock.data === null && list.total > 0) ? (
        failure && !products.loading && !stock.loading ? (
          <LoadFailed
            message={errorMessage(failure, 'Не вдалося завантажити склад')}
            onRetry={() => {
              products.reload();
              stock.reload();
            }}
          />
        ) : (
          <AdminInventorySkeleton />
        )
      ) : list.total === 0 ? (
        <p className="text-muted">
          {search ? `Товарів за запитом «${search}» не знайдено.` : 'Товарів ще немає.'}
        </p>
      ) : (
        <>
          <Table>
            <Thead>
              <Tr>
                <Th>Товар</Th>
                <Th align="right">На складі</Th>
                <Th align="right">Зарезервовано</Th>
                <Th align="right">Доступно</Th>
                <Th align="right">Дія</Th>
              </Tr>
            </Thead>
            <Tbody>
              {list.items.map((product) => {
                const row = inventoryRow(product, stockByProductId.get(product.id));
                return (
                  <StockAdjustmentRow
                    key={`${row.productId}:${row.onHand}:${row.reserved}`}
                    row={row}
                    onSave={save}
                  />
                );
              })}
            </Tbody>
          </Table>
          <Pagination
            page={list.page}
            totalPages={list.totalPages}
            disabled={products.loading || stock.loading}
            onPageChange={setPage}
          />
        </>
      )}
    </section>
  );
}

'use client';

import { useEffect, useState } from 'react';
import { Table, TableSkeleton, Tbody, Th, Thead, Tr } from '@/components/ui/table';
import { useToast } from '@/components/ui/toast';
import { api } from '@/lib/api/client';
import type { Paginated, Product, StockBalanceView } from '@/lib/api/types';
import { StockAdjustmentRow, type InventoryRow } from './inventory/stock-adjustment-row';

export function AdminInventory() {
  const toast = useToast();
  const [rows, setRows] = useState<InventoryRow[]>([]);
  const [loading, setLoading] = useState(true);

  function buildRows(
    balances: StockBalanceView[],
    products: Product[],
  ): InventoryRow[] {
    const byId = new Map(balances.map((balance) => [balance.productId, balance]));
    return products.map((product) => {
      const balance = byId.get(product.id);
      return {
        productId: product.id,
        name: product.name,
        onHand: balance?.onHand ?? 0,
        reserved: balance?.reserved ?? 0,
        available: balance?.available ?? 0,
      };
    });
  }

  async function reload(): Promise<void> {
    const data = await Promise.all([
      api.get<StockBalanceView[]>('/admin/inventory'),
      api.get<Paginated<Product>>('/admin/products?page=1&limit=100'),
    ]).catch(() => null);
    if (!data) {
      return;
    }
    const [balances, page] = data;
    setRows(buildRows(balances, page.items));
  }

  useEffect(() => {
    let active = true;
    Promise.all([
      api.get<StockBalanceView[]>('/admin/inventory'),
      api.get<Paginated<Product>>('/admin/products?page=1&limit=100'),
    ])
      .then(([balances, page]) => {
        if (active) {
          setRows(buildRows(balances, page.items));
        }
      })
      .catch((cause: unknown) => {
        if (active) {
          toast.reportError(cause, 'Не вдалося завантажити склад');
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [toast]);

  async function save(productId: string, onHand: number): Promise<void> {
    await toast.run(
      async () => {
        await api.post<void>('/admin/inventory/adjustments', { productId, onHand });
        await reload();
      },
      { success: 'Залишок оновлено', error: 'Не вдалося оновити залишок' },
    );
  }

  return (
    <section className="flex flex-col gap-6">
      <p className="max-w-prose text-sm text-muted">
        Відредагуйте кількість на складі прямо у списку та збережіть зміни по
        кожному товару.
      </p>
      {loading ? (
        <TableSkeleton
          rows={5}
          columns={[
            { header: 'Товар', cell: 'h-4 w-40' },
            { header: 'На складі', align: 'right', cell: 'h-10 w-28 rounded-control' },
            { header: 'Зарезервовано', align: 'right', cell: 'h-4 w-10' },
            { header: 'Доступно', align: 'right', cell: 'h-4 w-10' },
            { header: 'Дія', align: 'right', cell: 'h-8 w-28 rounded-control' },
          ]}
        />
      ) : (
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
            {rows.map((row) => (
              <StockAdjustmentRow
                key={`${row.productId}:${row.onHand}`}
                row={row}
                onSave={save}
              />
            ))}
          </Tbody>
        </Table>
      )}
    </section>
  );
}

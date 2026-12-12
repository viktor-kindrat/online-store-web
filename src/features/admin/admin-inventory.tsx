'use client';

import { Check } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableSkeleton, Tbody, Td, Th, Thead, Tr } from '@/components/ui/table';
import { useToast } from '@/components/ui/toast';
import { api } from '@/lib/api/client';
import type { Paginated, Product, StockBalanceView } from '@/lib/api/types';

interface InventoryRow {
  productId: string;
  name: string;
  onHand: number;
  reserved: number;
  available: number;
}

export function AdminInventory() {
  const toast = useToast();
  const [rows, setRows] = useState<InventoryRow[]>([]);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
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

  function draftValue(row: InventoryRow): string {
    return drafts[row.productId] ?? String(row.onHand);
  }

  function setDraft(productId: string, value: string): void {
    setDrafts((current) => ({ ...current, [productId]: value }));
  }

  function isDirty(row: InventoryRow): boolean {
    const draft = drafts[row.productId];
    if (draft === undefined) {
      return false;
    }
    const parsed = Number(draft);
    return draft.trim() !== '' && Number.isFinite(parsed) && parsed !== row.onHand;
  }

  async function save(row: InventoryRow): Promise<void> {
    setSavingId(row.productId);
    await toast.run(
      async () => {
        await api.post<void>('/admin/inventory/adjustments', {
          productId: row.productId,
          onHand: Number(draftValue(row)),
        });
        setDrafts((current) => {
          const next = { ...current };
          delete next[row.productId];
          return next;
        });
        await reload();
      },
      { success: 'Залишок оновлено', error: 'Не вдалося оновити залишок' },
    );
    setSavingId(null);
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
            {rows.map((row) => {
              const dirty = isDirty(row);
              const saving = savingId === row.productId;
              return (
                <Tr key={row.productId}>
                  <Td>{row.name}</Td>
                  <Td align="right">
                    <Input
                      type="number"
                      min={0}
                      value={draftValue(row)}
                      onChange={(event) =>
                        setDraft(row.productId, event.target.value)
                      }
                      onKeyDown={(event) => {
                        if (event.key === 'Enter' && dirty && !saving) {
                          void save(row);
                        }
                      }}
                      aria-label={`Кількість на складі: ${row.name}`}
                      className="ml-auto w-28 text-right tabular-nums"
                    />
                  </Td>
                  <Td numeric>{row.reserved}</Td>
                  <Td numeric>{row.available}</Td>
                  <Td align="right">
                    <Button
                      size="sm"
                      onClick={() => void save(row)}
                      disabled={!dirty || saving}
                      className="ml-auto"
                    >
                      <Check className="size-4" aria-hidden />
                      Зберегти
                    </Button>
                  </Td>
                </Tr>
              );
            })}
          </Tbody>
        </Table>
      )}
    </section>
  );
}

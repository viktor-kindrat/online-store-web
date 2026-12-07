'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { TableRowsSkeleton } from '@/components/ui/skeleton';
import { useToast } from '@/components/ui/toast';
import { api } from '@/lib/api/client';
import type { Paginated, Product, StockBalanceView } from '@/lib/api/types';

export function AdminInventory() {
  const toast = useToast();
  const [balances, setBalances] = useState<StockBalanceView[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [productId, setProductId] = useState('');
  const [onHand, setOnHand] = useState('0');
  const [loading, setLoading] = useState(true);

  async function reload(): Promise<void> {
    const data = await Promise.all([
      api.get<StockBalanceView[]>('/admin/inventory'),
      api.get<Paginated<Product>>('/admin/products?page=1&limit=100'),
    ]).catch(() => null);
    if (!data) {
      return;
    }
    const [loadedBalances, page] = data;
    setBalances(loadedBalances);
    setProducts(page.items);
    if (!productId && page.items[0]) {
      setProductId(page.items[0].id);
    }
  }

  useEffect(() => {
    let active = true;
    Promise.all([
      api.get<StockBalanceView[]>('/admin/inventory'),
      api.get<Paginated<Product>>('/admin/products?page=1&limit=100'),
    ])
      .then(([loadedBalances, page]) => {
        if (!active) {
          return;
        }
        setBalances(loadedBalances);
        setProducts(page.items);
        if (page.items[0]) {
          setProductId(page.items[0].id);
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

  function nameOf(id: string): string {
    return products.find((product) => product.id === id)?.name ?? id;
  }

  async function adjust(): Promise<void> {
    await toast.run(
      async () => {
        await api.post<void>('/admin/inventory/adjustments', {
          productId,
          onHand: Number(onHand),
        });
        await reload();
      },
      { success: 'Залишок оновлено', error: 'Не вдалося оновити залишок' },
    );
  }

  return (
    <section className="flex flex-col gap-6">
      <div className="flex max-w-xl flex-wrap items-end gap-3">
        <Select
          value={productId}
          onChange={(event) => setProductId(event.target.value)}
          aria-label="Товар"
          className="w-64"
        >
          {products.map((product) => (
            <option key={product.id} value={product.id}>
              {product.name}
            </option>
          ))}
        </Select>
        <Input
          type="number"
          value={onHand}
          onChange={(event) => setOnHand(event.target.value)}
          aria-label="Кількість на складі"
          className="w-32"
        />
        <Button onClick={() => void adjust()}>Встановити залишок</Button>
      </div>
      {loading ? (
        <TableRowsSkeleton rows={5} cols={4} />
      ) : (
        <table className="w-full text-left text-sm">
          <thead className="text-muted">
            <tr>
              <th className="py-2">Товар</th>
              <th className="pl-6 text-right">На складі</th>
              <th className="pl-6 text-right">Зарезервовано</th>
              <th className="pl-6 text-right">Доступно</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {balances.map((balance) => (
              <tr key={balance.productId}>
                <td className="py-2">{nameOf(balance.productId)}</td>
                <td className="pl-6 text-right tabular-nums">{balance.onHand}</td>
                <td className="pl-6 text-right tabular-nums">{balance.reserved}</td>
                <td className="pl-6 text-right tabular-nums">
                  {balance.available}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}

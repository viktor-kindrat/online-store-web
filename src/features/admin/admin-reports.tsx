'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { TableRowsSkeleton } from '@/components/ui/skeleton';
import { useToast } from '@/components/ui/toast';
import { api } from '@/lib/api/client';
import type {
  RevenueReport,
  SalesByCategoryRow,
  TopProductRow,
} from '@/lib/api/types';
import { formatMinor } from '@/lib/utils/money';

export function AdminReports() {
  const toast = useToast();
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [revenue, setRevenue] = useState<RevenueReport | null>(null);
  const [byCategory, setByCategory] = useState<SalesByCategoryRow[]>([]);
  const [topProducts, setTopProducts] = useState<TopProductRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      api.get<SalesByCategoryRow[]>('/admin/reports/sales-by-category'),
      api.get<TopProductRow[]>('/admin/reports/top-products?limit=10'),
    ])
      .then(([categories, products]) => {
        if (!active) {
          return;
        }
        setByCategory(categories);
        setTopProducts(products);
      })
      .catch((cause: unknown) => {
        if (active) {
          toast.reportError(cause, 'Не вдалося завантажити звіти');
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

  async function loadRevenue(): Promise<void> {
    const query = new URLSearchParams();
    if (from) {
      query.set('from', new Date(from).toISOString());
    }
    if (to) {
      query.set('to', new Date(to).toISOString());
    }
    await toast.run(
      async () => {
        setRevenue(
          await api.get<RevenueReport>(
            `/admin/reports/revenue?${query.toString()}`,
          ),
        );
      },
      { success: 'Звіт про дохід оновлено', error: 'Не вдалося завантажити дохід' },
    );
  }

  return (
    <section className="flex flex-col gap-8">
      <div className="flex flex-col gap-3">
        <h2 className="font-medium">Дохід</h2>
        <div className="flex flex-wrap items-end gap-3">
          <Input
            type="date"
            value={from}
            onChange={(event) => setFrom(event.target.value)}
          />
          <Input
            type="date"
            value={to}
            onChange={(event) => setTo(event.target.value)}
          />
          <Button onClick={() => void loadRevenue()}>Завантажити</Button>
        </div>
        {revenue ? (
          <p className="text-lg">
            <span className="font-semibold tabular-nums">
              {formatMinor(revenue.totalMinor)}
            </span>{' '}
            за <span className="tabular-nums">{revenue.orderCount}</span> замовлень
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-3">
        <h2 className="font-medium">Продажі за категоріями</h2>
        {loading ? (
          <TableRowsSkeleton rows={5} cols={3} />
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="text-muted">
              <tr>
                <th className="py-2">Категорія</th>
                <th className="pl-6 text-right">Одиниць</th>
                <th className="pl-6 text-right">Дохід</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {byCategory.map((row) => (
                <tr key={row.categoryId}>
                  <td className="py-2">{row.categoryName}</td>
                  <td className="pl-6 text-right tabular-nums">{row.unitsSold}</td>
                  <td className="pl-6 text-right tabular-nums font-semibold">
                    {formatMinor(row.revenueMinor)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="flex flex-col gap-3">
        <h2 className="font-medium">Топ товарів</h2>
        {loading ? (
          <TableRowsSkeleton rows={5} cols={3} />
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="text-muted">
              <tr>
                <th className="py-2">Товар</th>
                <th className="pl-6 text-right">Одиниць</th>
                <th className="pl-6 text-right">Дохід</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {topProducts.map((row) => (
                <tr key={row.productId}>
                  <td className="py-2">{row.productName}</td>
                  <td className="pl-6 text-right tabular-nums">{row.unitsSold}</td>
                  <td className="pl-6 text-right tabular-nums font-semibold">
                    {formatMinor(row.revenueMinor)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}

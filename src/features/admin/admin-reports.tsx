'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableSkeleton, Tbody, Td, Th, Thead, Tr } from '@/components/ui/table';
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
          <TableSkeleton
            rows={5}
            columns={[
              { header: 'Категорія', cell: 'h-4 w-40' },
              { header: 'Одиниць', align: 'right', cell: 'h-4 w-10' },
              { header: 'Дохід', align: 'right', cell: 'h-4 w-16' },
            ]}
          />
        ) : (
          <Table>
            <Thead>
              <Tr>
                <Th>Категорія</Th>
                <Th align="right">Одиниць</Th>
                <Th align="right">Дохід</Th>
              </Tr>
            </Thead>
            <Tbody>
              {byCategory.map((row) => (
                <Tr key={row.categoryId}>
                  <Td>{row.categoryName}</Td>
                  <Td numeric>{row.unitsSold}</Td>
                  <Td numeric className="font-semibold">
                    {formatMinor(row.revenueMinor)}
                  </Td>
                </Tr>
              ))}
            </Tbody>
          </Table>
        )}
      </div>

      <div className="flex flex-col gap-3">
        <h2 className="font-medium">Топ товарів</h2>
        {loading ? (
          <TableSkeleton
            rows={5}
            columns={[
              { header: 'Товар', cell: 'h-4 w-40' },
              { header: 'Одиниць', align: 'right', cell: 'h-4 w-10' },
              { header: 'Дохід', align: 'right', cell: 'h-4 w-16' },
            ]}
          />
        ) : (
          <Table>
            <Thead>
              <Tr>
                <Th>Товар</Th>
                <Th align="right">Одиниць</Th>
                <Th align="right">Дохід</Th>
              </Tr>
            </Thead>
            <Tbody>
              {topProducts.map((row) => (
                <Tr key={row.productId}>
                  <Td>{row.productName}</Td>
                  <Td numeric>{row.unitsSold}</Td>
                  <Td numeric className="font-semibold">
                    {formatMinor(row.revenueMinor)}
                  </Td>
                </Tr>
              ))}
            </Tbody>
          </Table>
        )}
      </div>
    </section>
  );
}

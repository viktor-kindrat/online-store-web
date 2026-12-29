'use client';

import type { ReactNode } from 'react';
import { LoadFailed } from '@/components/feedback/load-failed';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableSkeleton, Tbody, Td, Th, Thead, Tr } from '@/components/ui/table';
import type { RevenueReport, SalesByCategoryRow, TopProductRow } from '@/lib/api/types';
import { useApiResource, type ApiResource } from '@/lib/hooks/use-api-resource';
import { useListParams } from '@/lib/hooks/use-list-params';
import { errorMessage } from '@/lib/utils/errors';
import { formatMinor } from '@/lib/utils/money';
import {
  describeReportPeriod,
  parseReportPeriod,
  ReportPeriodForm,
  reportPeriodQuery,
  type ReportPeriod,
} from './reports/report-period-form';

const TOP_PRODUCTS_LIMIT = 10;

interface SalesRow {
  key: string;
  label: string;
  unitsSold: number;
  revenueMinor: number;
}

function reportPath(report: string, period: ReportPeriod, extra: Record<string, string> = {}): string {
  const query = reportPeriodQuery(period);
  for (const [name, value] of Object.entries(extra)) {
    query.set(name, value);
  }
  const search = query.toString();
  return search ? `/admin/reports/${report}?${search}` : `/admin/reports/${report}`;
}

function ReportSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-3">
      <h2 className="font-medium">{title}</h2>
      {children}
    </div>
  );
}

function ReportState<TData>({
  resource,
  fallback,
  failure,
  children,
}: {
  resource: ApiResource<TData>;
  fallback: ReactNode;
  failure: string;
  children: (data: TData) => ReactNode;
}) {
  if (resource.data !== null) {
    return children(resource.data);
  }
  if (resource.loading) {
    return fallback;
  }
  return <LoadFailed message={errorMessage(resource.error, failure)} onRetry={resource.reload} />;
}

function SalesTable({ firstHeader, rows }: { firstHeader: string; rows: readonly SalesRow[] }) {
  if (rows.length === 0) {
    return <p className="text-muted">За цей період оплачених продажів немає.</p>;
  }
  return (
    <Table>
      <Thead>
        <Tr>
          <Th>{firstHeader}</Th>
          <Th align="right">Одиниць</Th>
          <Th align="right">Дохід</Th>
        </Tr>
      </Thead>
      <Tbody>
        {rows.map((row) => (
          <Tr key={row.key}>
            <Td>{row.label}</Td>
            <Td numeric>{row.unitsSold}</Td>
            <Td numeric className="font-semibold">
              {formatMinor(row.revenueMinor)}
            </Td>
          </Tr>
        ))}
      </Tbody>
    </Table>
  );
}

function SalesTableSkeleton({ firstHeader }: { firstHeader: string }) {
  return (
    <TableSkeleton
      rows={5}
      columns={[
        { header: firstHeader, cell: 'h-4 w-40' },
        { header: 'Одиниць', align: 'right', cell: 'h-4 w-10' },
        { header: 'Дохід', align: 'right', cell: 'h-4 w-16' },
      ]}
    />
  );
}

export function AdminReportsSkeleton() {
  return (
    <section className="flex flex-col gap-8">
      <Skeleton className="h-16 w-full max-w-lg" />
      <Skeleton className="h-8 w-64" />
      <SalesTableSkeleton firstHeader="Категорія" />
    </section>
  );
}

export function AdminReports() {
  const { value, update } = useListParams();
  const period = parseReportPeriod(value('from'), value('to'));
  const revenue = useApiResource<RevenueReport>(reportPath('revenue', period));
  const byCategory = useApiResource<SalesByCategoryRow[]>(reportPath('sales-by-category', period));
  const topProducts = useApiResource<TopProductRow[]>(
    reportPath('top-products', period, { limit: String(TOP_PRODUCTS_LIMIT) }),
  );

  return (
    <section className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <ReportPeriodForm
          value={period}
          submitLabel="Показати"
          onSubmit={(next) => update({ from: next.from || null, to: next.to || null })}
          onReset={() => update({ from: null, to: null })}
        />
        <p className="text-sm text-muted">
          Звіти {describeReportPeriod(period)}. Замовлення враховуються за датою оплати.
        </p>
      </div>

      <ReportSection title="Дохід">
        <ReportState
          resource={revenue}
          failure="Не вдалося завантажити дохід"
          fallback={<Skeleton className="h-7 w-64" />}
        >
          {(report) => (
            <div className="flex flex-col gap-3">
              <p className="text-lg">
                <span className="font-semibold tabular-nums">{formatMinor(report.totalMinor)}</span>{' '}
                за <span className="tabular-nums">{report.orderCount}</span> оплачених замовлень
              </p>
              <dl className="flex max-w-xs flex-col gap-2 border-t border-border pt-3 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-muted">Товари</dt>
                  <dd className="tabular-nums">{formatMinor(report.itemsMinor)}</dd>
                </div>
                {report.discountMinor > 0 ? (
                  <div className="flex justify-between gap-4 text-success">
                    <dt>Знижки</dt>
                    <dd className="tabular-nums">−{formatMinor(report.discountMinor)}</dd>
                  </div>
                ) : null}
                <div className="flex justify-between gap-4">
                  <dt className="text-muted">Доставка</dt>
                  <dd className="tabular-nums">{formatMinor(report.deliveryMinor)}</dd>
                </div>
                <div className="mt-1 flex justify-between gap-4 border-t border-border pt-3 text-base">
                  <dt className="font-semibold">Разом</dt>
                  <dd className="font-semibold tabular-nums">{formatMinor(report.totalMinor)}</dd>
                </div>
              </dl>
            </div>
          )}
        </ReportState>
      </ReportSection>

      <ReportSection title="Продажі за категоріями">
        <ReportState
          resource={byCategory}
          failure="Не вдалося завантажити продажі за категоріями"
          fallback={<SalesTableSkeleton firstHeader="Категорія" />}
        >
          {(rows) => (
            <SalesTable
              firstHeader="Категорія"
              rows={rows.map((row) => ({
                key: row.categoryId,
                label: row.categoryName,
                unitsSold: row.unitsSold,
                revenueMinor: row.revenueMinor,
              }))}
            />
          )}
        </ReportState>
      </ReportSection>

      <ReportSection title={`Топ-${TOP_PRODUCTS_LIMIT} товарів`}>
        <ReportState
          resource={topProducts}
          failure="Не вдалося завантажити топ товарів"
          fallback={<SalesTableSkeleton firstHeader="Товар" />}
        >
          {(rows) => (
            <SalesTable
              firstHeader="Товар"
              rows={rows.map((row) => ({
                key: row.productId,
                label: row.productName,
                unitsSold: row.unitsSold,
                revenueMinor: row.revenueMinor,
              }))}
            />
          )}
        </ReportState>
      </ReportSection>
    </section>
  );
}

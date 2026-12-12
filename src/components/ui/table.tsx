import type {
  ReactNode,
  TdHTMLAttributes,
  ThHTMLAttributes,
} from 'react';
import { Skeleton } from '@/components/ui/skeleton';

type Align = 'left' | 'right' | 'center';

function alignClass(align: Align): string {
  if (align === 'right') {
    return 'text-right';
  }
  if (align === 'center') {
    return 'text-center';
  }
  return 'text-left';
}

export function Table({
  className = '',
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={`overflow-hidden rounded-md border border-border bg-surface shadow-[var(--shadow-1)] ${className}`}
    >
      <table className="w-full border-collapse text-left text-sm">
        {children}
      </table>
    </div>
  );
}

export function Thead({ children }: { children: ReactNode }) {
  return <thead>{children}</thead>;
}

export function Tbody({ children }: { children: ReactNode }) {
  return <tbody>{children}</tbody>;
}

export function Tr({
  className = '',
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return <tr className={className}>{children}</tr>;
}

const TH_BASE =
  'border-b border-border-strong bg-surface-muted px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.04em] text-muted';

interface ThProps extends ThHTMLAttributes<HTMLTableCellElement> {
  align?: Align | undefined;
}

export function Th({ align = 'left', className = '', children, ...props }: ThProps) {
  return (
    <th className={`${TH_BASE} ${alignClass(align)} ${className}`} {...props}>
      {children}
    </th>
  );
}

const TD_BASE = 'border-b border-border px-4 py-3 align-middle';

interface TdProps extends TdHTMLAttributes<HTMLTableCellElement> {
  align?: Align | undefined;
  numeric?: boolean;
}

export function Td({
  align,
  numeric = false,
  className = '',
  children,
  ...props
}: TdProps) {
  const resolved: Align = align ?? (numeric ? 'right' : 'left');
  const numericClass = numeric ? 'tabular-nums' : '';
  return (
    <td
      className={`${TD_BASE} ${alignClass(resolved)} ${numericClass} ${className}`}
      {...props}
    >
      {children}
    </td>
  );
}

export interface SkeletonColumn {
  header?: ReactNode;
  align?: Align;
  cell?: string;
}

function skeletonAlign(align?: Align): string {
  if (align === 'right') {
    return 'ml-auto';
  }
  if (align === 'center') {
    return 'mx-auto';
  }
  return '';
}

export function TableSkeleton({
  columns,
  rows = 5,
}: {
  columns: SkeletonColumn[];
  rows?: number;
}) {
  return (
    <Table>
      <Thead>
        <Tr>
          {columns.map((column, index) => (
            <Th key={index} align={column.align}>
              {column.header}
            </Th>
          ))}
        </Tr>
      </Thead>
      <Tbody>
        {Array.from({ length: rows }, (_, row) => (
          <Tr key={row}>
            {columns.map((column, index) => (
              <Td key={index} align={column.align}>
                <Skeleton
                  className={`${column.cell ?? (index === 0 ? 'h-4 w-40' : 'h-4 w-16')} ${skeletonAlign(column.align)}`}
                />
              </Td>
            ))}
          </Tr>
        ))}
      </Tbody>
    </Table>
  );
}

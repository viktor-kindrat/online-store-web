import type { ReactNode } from 'react';
import type { DiscountType, OrderStatus, ProductStatus } from '@/lib/api/types';

export type BadgeTone = 'neutral' | 'success' | 'warning' | 'info' | 'danger';

const TONES: Record<BadgeTone, string> = {
  neutral: 'bg-surface-muted text-muted',
  success: 'bg-success-soft text-success-text',
  warning: 'bg-warning-soft text-warning',
  info: 'bg-info-soft text-info',
  danger: 'bg-danger-soft text-danger-text',
};

export function Badge({
  tone = 'neutral',
  className = '',
  children,
}: {
  tone?: BadgeTone;
  className?: string;
  children: ReactNode;
}): ReactNode {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${TONES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

const ORDER_STATUS_TONES: Record<OrderStatus, BadgeTone> = {
  PENDING_PAYMENT: 'warning',
  PAID: 'info',
  PROCESSING: 'info',
  SHIPPED: 'info',
  DELIVERED: 'success',
  CANCELLED: 'danger',
};

const PRODUCT_STATUS_TONES: Record<ProductStatus, BadgeTone> = {
  DRAFT: 'neutral',
  ACTIVE: 'success',
  ARCHIVED: 'neutral',
};

export function orderStatusTone(status: OrderStatus): BadgeTone {
  return ORDER_STATUS_TONES[status] ?? 'neutral';
}

export function productStatusTone(status: ProductStatus): BadgeTone {
  return PRODUCT_STATUS_TONES[status] ?? 'neutral';
}

const DISCOUNT_TYPE_TONES: Record<DiscountType, BadgeTone> = {
  PERCENTAGE: 'info',
  FIXED_AMOUNT: 'neutral',
};

export function discountTypeTone(type: DiscountType): BadgeTone {
  return DISCOUNT_TYPE_TONES[type] ?? 'neutral';
}

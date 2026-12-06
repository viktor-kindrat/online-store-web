import type {
  DeliveryMethodCode,
  DiscountType,
  OrderStatus,
  ProductStatus,
} from '@/lib/api/types';

const PRODUCT_STATUS_LABELS: Record<ProductStatus, string> = {
  DRAFT: 'Чернетка',
  ACTIVE: 'Активний',
  ARCHIVED: 'Архівований',
};

const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING_PAYMENT: 'Очікує оплати',
  PAID: 'Оплачено',
  PROCESSING: 'Обробляється',
  SHIPPED: 'Відправлено',
  DELIVERED: 'Доставлено',
  CANCELLED: 'Скасовано',
};

const DISCOUNT_TYPE_LABELS: Record<DiscountType, string> = {
  PERCENTAGE: 'Відсоток',
  FIXED_AMOUNT: 'Фіксована сума',
};

const DELIVERY_METHOD_LABELS: Record<DeliveryMethodCode, string> = {
  COURIER: "Кур'єрська доставка",
  POSTAL_SERVICE: 'Поштова служба',
  PICKUP: 'Самовивіз',
};

export function productStatusLabel(status: ProductStatus): string {
  return PRODUCT_STATUS_LABELS[status] ?? status;
}

export function orderStatusLabel(status: OrderStatus): string {
  return ORDER_STATUS_LABELS[status] ?? status;
}

export function discountTypeLabel(type: DiscountType): string {
  return DISCOUNT_TYPE_LABELS[type] ?? type;
}

export function deliveryMethodLabel(code: DeliveryMethodCode): string {
  return DELIVERY_METHOD_LABELS[code] ?? code;
}

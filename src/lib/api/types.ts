import type { components } from './generated/schema';

type Schemas = components['schemas'];

export interface Paginated<TItem> {
  items: TItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export type UserView = Schemas['UserView'];
export type PendingEmailVerificationView = Schemas['PendingEmailVerificationView'];

export type Category = Schemas['CategoryView'];
export type Product = Schemas['ProductView'];
export type ProductStatus = Product['status'];
export type ProductImageView = Schemas['ProductImageView'];
export type ProductAttributeView = Schemas['ProductAttributeView'];
export type ProductDetail = Schemas['ProductDetailView'];
export type ProductList = Schemas['ProductListResponse'];
export type MediaAssetView = Schemas['MediaAssetView'];

export type CartItemView = Schemas['CartItemView'];
export type CartView = Schemas['CartView'];

export type OrderLimits = Schemas['OrderLimitsView'];
export type DeliveryMethod = Schemas['DeliveryMethodView'];
export type DeliveryMethodCode = DeliveryMethod['code'];
export type DeliveryMethodUpdate = Schemas['UpdateDeliveryMethodRequestDto'];
export type QuoteLineView = Schemas['QuoteLineView'];
export type QuoteView = Schemas['QuoteView'];

export type ShippingAddress = Schemas['ShippingAddressDto'];
export type OrderItemView = Schemas['OrderItemView'];
export type OrderStatus = Schemas['OrderView']['status'];
export type OrderView = Omit<Schemas['OrderView'], 'shippingAddress'> & {
  shippingAddress: ShippingAddress;
};
export type AdminOrderView = Omit<Schemas['AdminOrderView'], 'shippingAddress'> & {
  shippingAddress: ShippingAddress;
};
export type OrderList = Paginated<OrderView>;
export type AdminOrderList = Paginated<AdminOrderView>;
export type OrderCancellationView = Schemas['OrderCancellationView'];

export type CustomerDetailsView = Schemas['CustomerDetailsView'];
export type CustomerList = Schemas['CustomerListResponse'];

export type CustomerProfile = Schemas['CustomerProfileView'];
export type UpdateProfileInput = Schemas['UpdateProfileRequestDto'];
export type CustomerAddress = Schemas['CustomerAddressView'];
export type AddressInput = Schemas['AddressRequestDto'];

export type PaymentFormFieldValue = string | number | Array<string | number>;
export type PaymentInitiatedView = Omit<Schemas['PaymentInitiatedView'], 'formFields'> & {
  formFields?: Record<string, PaymentFormFieldValue>;
};

export type Promotion = Schemas['PromotionView'];
export type DiscountType = Promotion['discountType'];

export type StockBalanceView = Schemas['StockBalanceView'];

export type RevenueReport = Schemas['RevenueReportView'];
export type SalesByCategoryRow = Schemas['SalesByCategoryView'];
export type TopProductRow = Schemas['TopProductView'];

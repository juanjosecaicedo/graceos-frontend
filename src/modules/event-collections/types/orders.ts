import type { ApiCollection, ApiResource } from "@/types/Api";
import type { DeliveryType } from "./delivery";
import type { PaymentMethod } from "./index";
import type { SaleLine } from "./money";

export const ORDER_STATUSES = ["reserved", "fulfilled", "cancelled", "expired"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

/** Lo que un miembro apartó desde la app. */
export interface OrderAttributes {
  code: string;
  event_collection_id: number;
  status: OrderStatus;
  member_id: number;
  person: string | null;
  phone: string | null;
  total: number;
  shipping_cost: number;
  delivery_type: DeliveryType;
  delivery_name: string;
  delivery_address: string | null;
  notes: string | null;
  lines: (SaleLine & { unit_price: number })[];
  created_at: string;
}

export type OrderResource = ApiResource<OrderAttributes>;
export type OrdersPage = ApiCollection<OrderAttributes>;

export interface OrderFilters extends Record<string, unknown> {
  status: OrderStatus;
  search?: string;
  page?: number;
  per_page?: number;
}

export interface FulfillData {
  payment_method: PaymentMethod;
  paid_amount: number;
}

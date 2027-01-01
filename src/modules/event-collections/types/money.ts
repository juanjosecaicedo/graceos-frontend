import type { ApiCollection, ApiResource } from "@/types/Api";
import type { PaymentMethod } from "./index";

export interface SaleLine {
  item_name: string;
  variant_name: string | null;
  quantity: number;
}

/** Una venta o un aporte, con la misma forma. */
export interface ActivityAttributes {
  kind: "sale" | "contribution";
  /** Id de la venta o del pago. */
  record_id: number;
  person: string | null;
  total: number;
  balance: number;
  status: "paid" | "debt" | "voided";
  payment_method: PaymentMethod | null;
  lines: SaleLine[];
  notes: string | null;
  created_at: string;
}

export type ActivityResource = ApiResource<ActivityAttributes>;
export type ActivityPage = ApiCollection<ActivityAttributes>;

export interface ActivityFilters extends Record<string, unknown> {
  filter?: "debt" | "contributions";
  search?: string;
  page?: number;
  per_page?: number;
}

/** Quien compra o aporta: un miembro o solo un nombre. */
export interface Buyer {
  member_id: number | null;
  person_name: string | null;
}

export interface SaleData extends Buyer {
  event_collection_id: number;
  lines: { variant_id: number; quantity: number }[];
  payment_method: PaymentMethod;
  paid_amount: number;
}

export interface PaymentData extends Partial<Buyer> {
  event_collection_id: number;
  /** La venta que se abona; sin ella es un aporte. */
  event_collection_sale_id?: number;
  amount: number;
  payment_method: PaymentMethod;
}

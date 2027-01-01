import type { ApiCollection, ApiMeta, ApiResource } from "@/types/Api";

export interface CollectionAttributes {
  name: string;
  description: string | null;
  /** La meta; `null` cuando no hay. */
  total_amount: number | null;
  is_active: boolean;
  closed_at: string | null;
  event_id: number;
  collected_amount: number;
  /** Lo que deben los compradores. */
  pending_amount: number;
  progress_percentage: number | null;
  /** Lo que se registró en Finanzas al cerrar. */
  registered_income: number;
  items_count: number;
  sold_out_count: number;
  available_units: number;
  /** Los miembros apartan productos desde la app. */
  sells_in_app: boolean;
  /** Último día para apartar y recoger. */
  order_deadline: string | null;
  /** No viene en el listado. */
  delivery_method_ids?: number[];
  open_orders_count: number;
  event?: CollectionEvent;
  created_at: string;
  updated_at: string;
}

export interface CollectionEvent {
  title: string;
  start_date: string;
  end_date: string | null;
  church_id: number;
}

export type CollectionResource = ApiResource<CollectionAttributes>;
export type CollectionsPage = ApiCollection<CollectionAttributes, ApiMeta<CollectionResource>>;

export interface CollectionFilters extends Record<string, unknown> {
  search?: string;
  page?: number;
  per_page?: number;
}

export interface CollectionData {
  name: string;
  event_id: number;
  total_amount: number | null;
  description: string | null;
  sells_in_app: boolean;
  order_deadline: string | null;
  delivery_method_ids: number[];
}

/** Lo que hay en caja por forma de pago y lo que se registraría al cerrar. */
export interface CollectionStats {
  collected_amount: number;
  pending_amount: number;
  collected_by_method: Partial<Record<PaymentMethod, number>>;
  income_to_register: number;
}

export const PAYMENT_METHODS = ["cash", "transfer", "card"] as const;
/** La API acepta además cheque y otro, que el panel solo muestra. */
export type PaymentMethod = (typeof PAYMENT_METHODS)[number] | "check" | "other";

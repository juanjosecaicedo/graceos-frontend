import type { ApiCollection, ApiMeta, ApiResource } from "@/types/Api";

/** Una talla, un color o un sabor. Un producto sin ellos tiene una sola, sin nombre. */
export interface ItemVariant {
  id: number;
  name: string | null;
  stock: number;
}

export interface ItemAttributes {
  name: string;
  description: string | null;
  price: number;
  low_stock_threshold: number;
  event_collection_id: number;
  image_url: string | null;
  file_id: number | null;
  variants: ItemVariant[];
  entered_units: number;
  left_units: number;
  available_stock: number;
  is_out_of_stock: boolean;
  is_low_stock: boolean;
  created_at: string;
  updated_at: string;
}

export type ItemResource = ApiResource<ItemAttributes>;
export type ItemsPage = ApiCollection<ItemAttributes, ApiMeta<ItemResource>>;

export interface ItemFilters extends Record<string, unknown> {
  event_collection_id: string;
  per_page?: number;
}

export interface ItemData {
  event_collection_id: number;
  name: string;
  price: number;
  low_stock_threshold: number;
  file_id: number | null;
  /** La lista completa: la fila que no va se quita. */
  variants: { id?: number; name: string | null; stock?: number }[];
}

/** Motivos que elige una persona; los demás los pone el sistema. */
export const MANUAL_REASONS = ["restock", "damaged", "gifted", "lost", "correction"] as const;
export type ManualReason = (typeof MANUAL_REASONS)[number];
export type MovementReason = ManualReason | "initial" | "sale" | "voided_sale" | "order" | "released_order";

export interface MovementAttributes {
  variant_id: number;
  item_name: string;
  variant_name: string | null;
  reason: MovementReason;
  /** Negativa cuando salen unidades. */
  quantity: number;
  person: string | null;
  created_at: string;
}

export type MovementsPage = ApiCollection<MovementAttributes>;

export interface MovementData {
  variant_id: number;
  reason: ManualReason;
  quantity: number;
}

import type { ApiCollection, ApiMeta, ApiResource } from "@/types/Api";

export const DELIVERY_TYPES = ["pickup", "shipping"] as const;
export type DeliveryType = (typeof DELIVERY_TYPES)[number];

/** Dónde entrega una iglesia lo apartado, o cómo lo envía. */
export interface DeliveryMethodAttributes {
  church_id: number;
  church_name?: string;
  type: DeliveryType;
  name: string;
  /** Solo para recoger; en un envío la escribe quien aparta. */
  address: string | null;
  instructions: string | null;
  cost: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export type DeliveryMethodResource = ApiResource<DeliveryMethodAttributes>;
export type DeliveryMethodsPage = ApiCollection<DeliveryMethodAttributes, ApiMeta<DeliveryMethodResource>>;

export interface DeliveryMethodFilters extends Record<string, unknown> {
  church_id?: number;
  page?: number;
  per_page?: number;
}

export interface DeliveryMethodData {
  /** Solo al crear: no cambia de iglesia. */
  church_id?: number;
  type: DeliveryType;
  name: string;
  address: string | null;
  instructions: string | null;
  cost: number;
  is_active: boolean;
}

import { ApiCollection, ApiResource } from "@/types/Api";

export interface EventCollectionItemAttributes {
  name: string;
  description: string | null;
  price: string;
  stock: number;
  event_collection_id: number;
  sold_quantity: number;
  available_stock: number;
  is_out_of_stock: boolean;
  revenue: number;
  created_at: string;
  updated_at: string;
}

export type EventCollectionItemResource = ApiResource<EventCollectionItemAttributes>;
export type EventCollectionItemCollection = ApiCollection<EventCollectionItemAttributes>;

export interface EventCollectionItemFilters {
  search?: string;
  event_collection_id?: number;
  page?: number;
  per_page?: number;
  [key: string]: unknown;
}

export interface EventCollectionItemCreateData {
  name: string;
  description?: string;
  price: number;
  stock: number;
  event_collection_id: number;
}

export type EventCollectionItemUpdateData = Partial<EventCollectionItemCreateData>;

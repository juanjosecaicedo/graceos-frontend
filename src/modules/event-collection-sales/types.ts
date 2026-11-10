import { ApiCollection, ApiResource } from "@/types/Api";

export interface NestedMemberData {
  first_name: string;
  last_name: string;
  email: string | null;
  phone: string | null;
  address: string | null;
}

export interface NestedItemData {
  name: string;
  description?: string | null;
  price?: string;
}

export interface EventCollectionSaleAttributes {
  person_name: string | null;
  quantity: number;
  total_price: string;
  sale_date: string;
  event_collection_item_id: number;
  member_id: number | null;
  member: {
    data: NestedMemberData;
  } | null;
  item?: {
    data: NestedItemData;
  } | null;
  created_at: string;
  updated_at: string;
}

export type EventCollectionSaleResource = ApiResource<EventCollectionSaleAttributes>;
export type EventCollectionSaleCollection = ApiCollection<EventCollectionSaleAttributes>;

export interface EventCollectionSaleFilters {
  event_collection_item_id?: number;
  event_collection_id?: number;
  page?: number;
  per_page?: number;
  [key: string]: unknown;
}

export interface EventCollectionSaleCreateData {
  person_name?: string;
  quantity: number;
  total_price: number;
  sale_date: string;
  event_collection_item_id: number;
  member_id?: number;
}

export type EventCollectionSaleUpdateData = Partial<EventCollectionSaleCreateData>;

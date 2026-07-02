import { ApiCollection, ApiResource } from "@/types/Api";

export interface NestedEventAttributes {
  title: string;
  description: string;
  category: string | null;
  start_date: string;
  end_date: string;
  status: string;
  location: string;
  expected_attendees: number | null;
  church_id: number;
  created_at: string;
  updated_at: string;
}

export interface EventCollectionAttributes {
  name: string;
  description: string | null;
  total_amount: string;
  allow_installments: number;
  is_active: boolean;
  collected_amount: number;
  remaining_amount: number;
  progress_percentage: number;
  is_goal_reached: boolean;
  event_id: number;
  event: {
    data: ApiResource<NestedEventAttributes>;
  } | null;
  created_at: string;
  updated_at: string;
}

export type EventCollectionResource = ApiResource<EventCollectionAttributes>;
export type EventCollectionCollection = ApiCollection<EventCollectionAttributes>;

export interface EventCollectionFilters {
  search?: string;
  event_id?: number;
  page?: number;
  per_page?: number;
  [key: string]: unknown;
}

export interface EventCollectionCreateData {
  name: string;
  description?: string;
  total_amount: number;
  allow_installments: number;
  is_active: boolean;
  event_id: number;
}

export type EventCollectionUpdateData = Partial<EventCollectionCreateData>;

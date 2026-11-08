import { ApiCollection, ApiResource } from "@/types/Api";

export interface TaskTagAttributes {
  church_id: number;
  name: string;
  color: string;
  description: string | null;
  is_active: boolean;
  tasks_count?: number;
  created_at?: string;
  updated_at?: string;
}

export type TaskTagResource = ApiResource<TaskTagAttributes>;
export type TaskTagsCollection = ApiCollection<TaskTagAttributes>;

export interface TaskTagCreateData {
  church_id: number;
  name: string;
  color: string;
  description?: string | null;
  is_active?: boolean;
}

export interface TaskTagUpdateData {
  name?: string;
  color?: string;
  description?: string | null;
  is_active?: boolean;
}

export interface TaskTagFilters extends Record<string, unknown> {
  church_id?: number;
  search?: string;
  is_active?: boolean;
  per_page?: number;
}


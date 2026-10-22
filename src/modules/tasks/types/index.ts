import { ApiCollection, ApiResource } from "@/types/Api";
import { UserResource } from "@/modules/users/types";

// Enums
export type TaskStatus = 'backlog' | 'todo' | 'in_progress' | 'in_review' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';
export type TaskHealth = 'not_started' | 'on_track' | 'at_risk' | 'blocked' | 'waiting';

// Task Tag / Category Types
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

// Task Types
export interface TaskAttributes {
  church_id: number;
  task_tag_id: number | null;
  title: string;
  description: string | null;
  status: TaskStatus;
  status_label: string;
  priority: TaskPriority;
  priority_label: string;
  priority_color: string;
  health: TaskHealth;
  health_label: string;
  health_color: string;
  assigned_to: number | null;
  created_by: number | null;
  due_date: string | null;
  completion_percentage: number;
  linked_to_type: string | null;
  linked_to_id: number | null;
  order: number;
  tag?: { data: TaskTagResource } | TaskTagResource | null;
  assignee?: { data: UserResource } | UserResource | null;
  creator?: { data: UserResource } | UserResource | null;
  created_at: string;
  updated_at: string;
}

export type TaskResource = ApiResource<TaskAttributes>;
export type TasksCollection = ApiCollection<TaskAttributes>;

export interface TaskCreateData {
  church_id: number;
  task_tag_id?: number | null;
  title: string;
  description?: string | null;
  status?: TaskStatus;
  priority?: TaskPriority;
  health?: TaskHealth;
  assigned_to?: number | null;
  due_date?: string | null;
  completion_percentage?: number;
  linked_to_type?: string | null;
  linked_to_id?: number | null;
  order?: number;
}

export interface TaskUpdateData {
  task_tag_id?: number | null;
  title?: string;
  description?: string | null;
  status?: TaskStatus;
  priority?: TaskPriority;
  health?: TaskHealth;
  assigned_to?: number | null;
  due_date?: string | null;
  completion_percentage?: number;
  linked_to_type?: string | null;
  linked_to_id?: number | null;
  order?: number;
}

export interface TaskReorderData {
  status: TaskStatus;
  order: number;
}

export interface TaskFilters extends Record<string, unknown> {
  church_id?: number;
  status?: TaskStatus;
  task_tag_id?: number;
  assigned_to?: number;
  priority?: TaskPriority;
  health?: TaskHealth;
  search?: string;
  per_page?: number;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
}

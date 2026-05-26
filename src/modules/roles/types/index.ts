import type { ApiCollection, ApiResource } from "@/types/Api";

export interface PermissionAttributes {
  name: string;
  guard_name: string;
  created_at: string;
  updated_at: string;
}

export interface RoleAttributes {
  name: string;
  guard_name: string;
  permissions: PermissionResource[];
  created_at: string;
  updated_at: string;
}

export type PermissionResource = ApiResource<PermissionAttributes>;
export type RoleResource = ApiResource<RoleAttributes>;
export type RolesCollection = ApiCollection<RoleAttributes>;

export interface RoleFilters {
  page?: number;
  per_page?: number;
  search?: string;
}

export interface CreateRoleData {
  name: string;
  guard_name: string;
}

export interface UpdateRoleData {
  id: string;
  name: string;
  guard_name: string;
}

import { CrudApi } from "@/lib/api/CrudApi";
import type {
  RoleFilters,
  RolesCollection,
  RoleResource,
  CreateRoleData,
  UpdateRoleData,
} from "@/modules/roles/types";

class RolesApi extends CrudApi<RoleResource, RolesCollection, RoleFilters, CreateRoleData, UpdateRoleData> {
  constructor() {
    super("/api", "/roles");
  }

  override async index(filters?: RoleFilters): Promise<RolesCollection> {
    const params = new URLSearchParams();
    if (filters?.page) params.set("page", String(filters.page));
    if (filters?.per_page) params.set("per_page", String(filters.per_page));
    if (filters?.search) params.set("search", filters.search);

    const qs = params.toString();
    return this.request<RolesCollection>(`${this.resourcePath}${qs ? `?${qs}` : ""}`);
  }
}

export const roleApi = new RolesApi();

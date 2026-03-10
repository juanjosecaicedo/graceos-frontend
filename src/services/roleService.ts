import {NewRole, roles} from "@/drizzle/schema";
import { RolesRepository } from "@/repositories/rolesRepository";
import {BaseService} from "@/services/baseService";

class RoleServiceClass extends BaseService<typeof RolesRepository, NewRole, any> {
  constructor() {
    super(RolesRepository);
  }

  protected getEntityName(): string {
    return "Roles";
  }

  /**
   * Define filter configuration for the service
   */
  protected getFilterConfig() {
    return {
      search: { field: roles.name, type: 'search' as const }
    };
  }

  /**
   * Define sort configuration for dynamic sorting
   */
  protected getSortConfig() {
    return {
      name: roles.name,
      createdAt: roles.createdAt,
      updatedAt: roles.updatedAt
    };
  }

  /**
   * Define default sort configuration
   */
  protected getDefaultSort() {
    return { field: roles.createdAt, direction: 'desc' as const };
  }
}

export const RoleService = new RoleServiceClass();

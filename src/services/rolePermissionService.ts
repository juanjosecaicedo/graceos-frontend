import { NewRolePermission, rolesPermissions } from "@/drizzle/schema";
import { RolePermissionRepository } from "@/repositories/rolePermissionRepository";
import { BaseService } from "@/lib/baseService";

class RolePermissionServiceClass extends BaseService<typeof RolePermissionRepository, NewRolePermission, any> {
  constructor() {
    super(RolePermissionRepository);
  }

  /**
   * Define filter configuration for the service
   */
  protected getFilterConfig() {
    return {
      search: { field: rolesPermissions.permission, type: 'search' as const }
    };
  }

  /**
   * Define sort configuration for dynamic sorting
   */
  protected getSortConfig() {
    return {
      permission: rolesPermissions.permission,
      createdAt: rolesPermissions.createdAt,
      updatedAt: rolesPermissions.updatedAt
    };
  }

  /**
   * Define default sort configuration
   */
  protected getDefaultSort() {
    return { field: rolesPermissions.createdAt, direction: 'desc' as const };
  }

  /**
   * Override show to add validation
   */
  async show(id: number) {
    const rolePermission = await (this.repository as any).getById(id);
    if (!rolePermission || rolePermission.length === 0) {
      throw new Error('Role permission not found');
    }
    return rolePermission;
  }

  /**
   * Validate existence before update
   */
  protected async beforeUpdate(id: number, data: Partial<NewRolePermission>): Promise<Partial<NewRolePermission>> {
    const rolePermission = await (this.repository as any).getById(id);
    if (!rolePermission || rolePermission.length === 0) {
      throw new Error('Role permission not found');
    }
    return data;
  }

  /**
   * Validate existence before delete
   */
  protected async beforeDelete(id: number): Promise<void> {
    const rolePermission = await (this.repository as any).getById(id);
    if (!rolePermission || rolePermission.length === 0) {
      throw new Error('Role permission not found');
    }
  }
}

export const RolePermissionService = new RolePermissionServiceClass();

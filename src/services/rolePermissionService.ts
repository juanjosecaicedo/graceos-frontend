import { NewRolePermission, rolesPermissions } from "@/drizzle/schema";
import { RolePermissionRepository } from "@/repositories/rolePermissionRepository";
import { BaseService } from "@/services/baseService";
import { PermissionManager, getAllPermissions } from "@/lib/permissionManager";
import {PERMISSIONS} from "@/lib/permissions";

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

  /**
   * Get all available permissions in the system
   */
  getAllAvailablePermissions(): string[] {
    return getAllPermissions();
  }

  /**
   * Get permissions for a specific entity
   */
  getEntityPermissions(entityName: keyof typeof PERMISSIONS): string[] {
    return PermissionManager.getEntityPermissions(entityName);
  }

  /**
   * Validate if a permission exists in the system
   */
  isValidPermission(permission: string): boolean {
    return PermissionManager.isValidPermission(permission);
  }

  /**
   * Check if a user has a specific permission
   */
  async checkUserPermission(userId: number, permission: string): Promise<boolean> {
    return await PermissionManager.userHasPermission(userId, permission);
  }

  /**
   * Check if a role has a specific permission
   */
  async checkRolePermission(roleId: number, permission: string): Promise<boolean> {
    return await PermissionManager.roleHasPermission(roleId, permission);
  }

  /**
   * Get all permissions for a user
   */
  async getUserPermissions(userId: number): Promise<string[]> {
    return await PermissionManager.getUserPermissions(userId);
  }

  /**
   * Get CRUD permissions for a user on a specific entity
   */
  async getUserEntityPermissions(userId: number, entityName: keyof typeof PERMISSIONS) {
    return await PermissionManager.getUserEntityPermissions(userId, entityName);
  }

  /**
   * Override create to validate permission before creating
   */
  async create(data: NewRolePermission): Promise<any> {
    // Validate that the permission exists in the system
    if (!this.isValidPermission(data.permission)) {
      throw new Error(`Invalid permission: ${data.permission}. Use one of: ${getAllPermissions().join(', ')}`);
    }

    return await super.store(data);
  }

  /**
   * Override update to validate permission before updating
   */
  async update(id: number, data: Partial<NewRolePermission>): Promise<any> {
    // Validate that the permission exists in the system if permission is being updated
    if (data.permission && !this.isValidPermission(data.permission)) {
      throw new Error(`Invalid permission: ${data.permission}. Use one of: ${getAllPermissions().join(', ')}`);
    }

    return await super.update(id, data);
  }
}

export const RolePermissionService = new RolePermissionServiceClass();

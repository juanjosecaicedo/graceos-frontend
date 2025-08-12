import {db} from "@/drizzle/db";
import {rolesPermissions, users, roles} from "@/drizzle/schema";
import {eq, and} from "drizzle-orm";


type CrudPermissions = {
  CREATE?: string;
  VIEW?: string;
  EDIT?: string;
  DELETE?: string;
};

/**
 * Permission constants for all entities in the system
 * Each entity has standard CRUD permissions: create, view, edit, delete
 */
export const PERMISSIONS = {
  //Dashboar

  DASHBOARD: {
    VIEW: 'view_dashboard'
  },

  // Users entity
  USERS: {
    CREATE: 'create_users',
    VIEW: 'view_users',
    EDIT: 'edit_users',
    DELETE: 'delete_users',
  },

  // Events entity
  EVENTS: {
    CREATE: 'create_events',
    VIEW: 'view_events',
    EDIT: 'edit_events',
    DELETE: 'delete_events',
  },

  // Members entity
  MEMBERS: {
    CREATE: 'create_members',
    VIEW: 'view_members',
    EDIT: 'edit_members',
    DELETE: 'delete_members',
  },

  // Churches entity
  CHURCHES: {
    CREATE: 'create_churches',
    VIEW: 'view_churches',
    EDIT: 'edit_churches',
    DELETE: 'delete_churches',
  },

  // Church Responsibles entity
  CHURCH_RESPONSIBLES: {
    CREATE: 'create_church_responsibles',
    VIEW: 'view_church_responsibles',
    EDIT: 'edit_church_responsibles',
    DELETE: 'delete_church_responsibles',
  },

  // Finances entity
  FINANCES: {
    CREATE: 'create_finances',
    VIEW: 'view_finances',
    EDIT: 'edit_finances',
    DELETE: 'delete_finances',
  },

  // Attendance entity
  ATTENDANCE: {
    CREATE: 'create_attendance',
    VIEW: 'view_attendance',
    EDIT: 'edit_attendance',
    DELETE: 'delete_attendance',
  },

  // Inventory entity
  INVENTORY: {
    CREATE: 'create_inventory',
    VIEW: 'view_inventory',
    EDIT: 'edit_inventory',
    DELETE: 'delete_inventory',
  },

  // Volunteers entity
  VOLUNTEERS: {
    CREATE: 'create_volunteers',
    VIEW: 'view_volunteers',
    EDIT: 'edit_volunteers',
    DELETE: 'delete_volunteers',
  },

  // Teams entity
  TEAMS: {
    CREATE: 'create_teams',
    VIEW: 'view_teams',
    EDIT: 'edit_teams',
    DELETE: 'delete_teams',
  },

  // QR Codes entity
  QR_CODES: {
    CREATE: 'create_qr_codes',
    VIEW: 'view_qr_codes',
    EDIT: 'edit_qr_codes',
    DELETE: 'delete_qr_codes',
  },

  // Notifications entity
  NOTIFICATIONS: {
    CREATE: 'create_notifications',
    VIEW: 'view_notifications',
    EDIT: 'edit_notifications',
    DELETE: 'delete_notifications',
  },

  // Personas entity
  PERSONAS: {
    CREATE: 'create_personas',
    VIEW: 'view_personas',
    EDIT: 'edit_personas',
    DELETE: 'delete_personas',
  },

  //News entinty
  NEWS: {
    CREATE: 'create_news',
    VIEW: 'view_news',
    EDIT: 'edit_news',
    DELETE: 'delete_news'
  },

  // Posts entity
  POSTS: {
    CREATE: 'create_posts',
    VIEW: 'view_posts',
    EDIT: 'edit_posts',
    DELETE: 'delete_posts',
  },

  // Conferences entity
  CONFERENCES: {
    CREATE: 'create_conferences',
    VIEW: 'view_conferences',
    EDIT: 'edit_conferences',
    DELETE: 'delete_conferences',
  },

  // Library entity
  LIBRARY: {
    CREATE: 'create_library',
    VIEW: 'view_library',
    EDIT: 'edit_library',
    DELETE: 'delete_library',
  },

  // Pastoral Agenda entity
  PASTORAL_AGENDA: {
    CREATE: 'create_pastoral_agenda',
    VIEW: 'view_pastoral_agenda',
    EDIT: 'edit_pastoral_agenda',
    DELETE: 'delete_pastoral_agenda',
  },

  // Spiritual Tracking entity
  SPIRITUAL_TRACKING: {
    CREATE: 'create_spiritual_tracking',
    VIEW: 'view_spiritual_tracking',
    EDIT: 'edit_spiritual_tracking',
    DELETE: 'delete_spiritual_tracking',
  },

  INCOMES: {
    CREATE: 'create_incomes',
    VIEW: 'view_incomes',
    EDIT: 'edit_incomes',
    DELETE: 'delete_incomes',
  },

  INCOME_CATEGORIES: {
    CREATE: 'create_income_categories',
    VIEW: 'view_income_categories',
    EDIT: 'edit_income_categories',
    DELETE: 'delete_income_categories',
  },

  EXPENSES: {
    CREATE: 'create_expenses',
    VIEW: 'view_expenses',
    EDIT: 'edit_expenses',
    DELETE: 'delete_expenses',
  },

  EXPENSE_CATEGORIES: {
    CREATE: 'create_expense_categories',
    VIEW: 'view_expense_categories',
    EDIT: 'edit_expense_categories',
    DELETE: 'delete_expense_categories',
  },

  // Fundraising Campaigns entity
  DONATIONS_CATEGORIES: {
    CREATE: 'create_donation_categories',
    VIEW: 'view_donation_categories',
    EDIT: 'edit_donation_categories',
    DELETE: 'delete_donation_categories',
  },

  FUNDRAISING_CAMPAIGNS: {
    CREATE: 'create_fundraising_campaigns',
    VIEW: 'view_fundraising_campaigns',
    EDIT: 'edit_fundraising_campaigns',
    DELETE: 'delete_fundraising_campaigns',
  },

  DONATIONS: {
    CREATE: 'create_donations',
    VIEW: 'view_donations',
    EDIT: 'edit_donations',
    DELETE: 'delete_donations',
  },

  // Roles entity
  ROLES: {
    CREATE: 'create_roles',
    VIEW: 'view_roles',
    EDIT: 'edit_roles',
    DELETE: 'delete_roles',
  },

  // Role Permissions entity
  ROLE_PERMISSIONS: {
    CREATE: 'create_role_permissions',
    VIEW: 'view_role_permissions',
    EDIT: 'edit_role_permissions',
    DELETE: 'delete_role_permissions',
  },
  SCHOOLS_TRACKING: {
    CREATE: 'create_schools_tracking',
    VIEW: 'view_schools_tracking',
    EDIT: 'edit_schools_tracking',
    DELETE: 'delete_schools_tracking',
  },

  SERVICES: {
    CREATE: 'create_services',
    VIEW: 'view_services',
    EDIT: 'edit_services',
    DELETE: 'delete_services',
  },

} as const;

/**
 * Get all available permissions as a flat array
 */
export const getAllPermissions = (): string[] => {
  const allPermissions: string[] = [];

  Object.values(PERMISSIONS).forEach(entityPermissions => {
    Object.values(entityPermissions).forEach(permission => {
      allPermissions.push(permission);
    });
  });

  return allPermissions;
};

/**
 * Permission Manager class for handling role and permission validations
 */
export class PermissionManager {

  /**
   * Check if a user has a specific permission
   * @param userId - The ID of the user
   * @param permission - The permission to check
   * @returns Promise<boolean> - True if user has permission, false otherwise
   */
  static async userHasPermission(userId: number, permission: string): Promise<boolean> {
    try {
      // Get user with their role
      const user = await db.query.users.findFirst({
        where: eq(users.id, userId),
        with: {
          role: {
            with: {
              permissions: true
            }
          }
        }
      });

      if (!user || !user.role) {
        return false;
      }

      // Check if the role has the specific permission and it's allowed
      const hasPermission = user.role.permissions.some(
        rolePermission => rolePermission.permission === permission && rolePermission.allowed
      );

      return hasPermission;
    } catch (error) {
      console.error('Error checking user permission:', error);
      return false;
    }
  }

  /**
   * Check if a user has multiple permissions (all must be true)
   * @param userId - The ID of the user
   * @param permissions - Array of permissions to check
   * @returns Promise<boolean> - True if user has all permissions, false otherwise
   */
  static async userHasAllPermissions(userId: number, permissions: string[]): Promise<boolean> {
    try {
      const permissionChecks = await Promise.all(
        permissions.map(permission => this.userHasPermission(userId, permission))
      );

      return permissionChecks.every(hasPermission => hasPermission);
    } catch (error) {
      console.error('Error checking multiple user permissions:', error);
      return false;
    }
  }

  /**
   * Check if a user has any of the specified permissions (at least one must be true)
   * @param userId - The ID of the user
   * @param permissions - Array of permissions to check
   * @returns Promise<boolean> - True if user has at least one permission, false otherwise
   */
  static async userHasAnyPermission(userId: number, permissions: string[]): Promise<boolean> {
    try {
      const permissionChecks = await Promise.all(
        permissions.map(permission => this.userHasPermission(userId, permission))
      );

      return permissionChecks.some(hasPermission => hasPermission);
    } catch (error) {
      console.error('Error checking any user permissions:', error);
      return false;
    }
  }

  /**
   * Get all permissions for a specific user
   * @param userId - The ID of the user
   * @returns Promise<string[]> - Array of permissions the user has
   */
  static async getUserPermissions(userId: number): Promise<string[]> {
    try {
      // Get user with their role and permissions
      const user = await db.query.users.findFirst({
        where: eq(users.id, userId),
        with: {
          role: {
            with: {
              permissions: true
            }
          }
        }
      });

      if (!user || !user.role) {
        return [];
      }

      // Return only allowed permissions
      return user.role.permissions
        .filter(rolePermission => rolePermission.allowed)
        .map(rolePermission => rolePermission.permission);
    } catch (error) {
      console.error('Error getting user permissions:', error);
      return [];
    }
  }

  /**
   * Check if a role has a specific permission
   * @param roleId - The ID of the role
   * @param permission - The permission to check
   * @returns Promise<boolean> - True if role has permission, false otherwise
   */
  static async roleHasPermission(roleId: number, permission: string): Promise<boolean> {
    try {
      const rolePermission = await db.query.rolesPermissions.findFirst({
        where: and(
          eq(rolesPermissions.roleId, roleId),
          eq(rolesPermissions.permission, permission)
        )
      });

      return rolePermission?.allowed || false;
    } catch (error) {
      console.error('Error checking role permission:', error);
      return false;
    }
  }

  /**
   * Validate if a permission exists in the system
   * @param permission - The permission to validate
   * @returns boolean - True if permission exists, false otherwise
   */
  static isValidPermission(permission: string): boolean {
    const allPermissions = getAllPermissions();
    return allPermissions.includes(permission);
  }

  /**
   * Get permissions by entity
   * @param entityName - Name of the entity (e.g., 'USERS', 'EVENTS')
   * @returns string[] - Array of permissions for the entity
   */
  static getEntityPermissions(entityName: keyof typeof PERMISSIONS): string[] {
    const entityPermissions = PERMISSIONS[entityName];
    if (!entityPermissions) {
      return [];
    }

    return Object.values(entityPermissions);
  }

  /**
   * Check if user can perform CRUD operations on an entity
   * @param userId - The ID of the user
   * @param entityName - Name of the entity
   * @returns Promise<{create: boolean, view: boolean, edit: boolean, delete: boolean}>
   */
  static async getUserEntityPermissions(userId: number, entityName: keyof typeof PERMISSIONS) {
    const entityPermissions = PERMISSIONS[entityName];

    if (!entityPermissions) {
      return {create: false, view: false, edit: false, delete: false};
    }

    const [canCreate, canView, canEdit, canDelete] = await Promise.all([
      //@ts-ignore
      this.userHasPermission(userId, entityPermissions.CREATE),
      //@ts-ignore
      this.userHasPermission(userId, entityPermissions.VIEW),
      //@ts-ignore
      this.userHasPermission(userId, entityPermissions.EDIT),
      //@ts-ignore
      this.userHasPermission(userId, entityPermissions.DELETE),
    ]);

    return {
      create: canCreate,
      view: canView,
      edit: canEdit,
      delete: canDelete,
    };
  }
}

/**
 * Middleware function to check permissions
 * @param userId - The ID of the user
 * @param requiredPermission - The permission required
 * @returns Promise<boolean> - True if authorized, false otherwise
 */
export const checkPermission = async (userId: number, requiredPermission: string): Promise<boolean> => {
  return await PermissionManager.userHasPermission(userId, requiredPermission);
};

/**
 * Middleware function to check multiple permissions (all required)
 * @param userId - The ID of the user
 * @param requiredPermissions - Array of permissions required
 * @returns Promise<boolean> - True if authorized, false otherwise
 */
export const checkAllPermissions = async (userId: number, requiredPermissions: string[]): Promise<boolean> => {
  return await PermissionManager.userHasAllPermissions(userId, requiredPermissions);
};

/**
 * Middleware function to check if user has any of the specified permissions
 * @param userId - The ID of the user
 * @param requiredPermissions - Array of permissions (at least one required)
 * @returns Promise<boolean> - True if authorized, false otherwise
 */
export const checkAnyPermission = async (userId: number, requiredPermissions: string[]): Promise<boolean> => {
  return await PermissionManager.userHasAnyPermission(userId, requiredPermissions);
};
import {NewRole, roles} from "@/drizzle/schema";
import { RolesRepository } from "@/repositories/rolesRepository";
import {BaseService, ServiceContext} from "@/services/baseService";
import {AuditLogService} from "@/services/auditLogService";

class RoleServiceClass extends BaseService<typeof RolesRepository, NewRole, any> {
  constructor() {
    super(RolesRepository);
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

  protected async afterCreate(data: any, ctx?: ServiceContext): Promise<NewRole & { id: number }> {
    // Audit log via event
    if (ctx?.request && ctx?.userId) {
      try {
        await AuditLogService.record(ctx.request, {
          action: "CREATE",
          entity: "roles",
          entityId: String(data.id),
          description: `Rol creado: ${data.name ?? data.id}`,
          metadata: {payload: data},
          success: true,
          userId: ctx.userId,
        } as any)
      } catch (e) {
        console.error("Audit log (afterCreate) failed:", e)
      }
    }
    return data;
  }

  protected async afterUpdate(id: number, data: any, ctx?: ServiceContext): Promise<NewRole & { id: number }> {
    // Audit log via event
    if (ctx?.request && ctx?.userId) {
      try {
        await AuditLogService.record(ctx.request, {
          action: "UPDATE",
          entity: "roles",
          entityId: String(id),
          description: `Rol actualizado: ${data[0].name ?? id}`,
          metadata: {payload: data},
          userId: ctx.userId,
        })
      } catch (e) {
        console.error("Audit log (afterUpdate) failed:", e)
      }
    }
    return data;
  }

  protected async afterDelete(id: number, data: any, ctx?: ServiceContext): Promise<any> {
    // Audit log via event
    if (ctx?.request && ctx?.userId) {
      try {
        await AuditLogService.record(ctx.request, {
          action: "DELETE",
          entity: "roles",
          entityId: String(data.id),
          description: `Rol eliminado: ${id}`,
          metadata: {payload: data},
          userId: ctx.userId,
        })
      } catch (e) {
        console.error("Audit log (afterDelete) failed:", e)
      }
    }
    return data;
  }
}

export const RoleService = new RoleServiceClass();

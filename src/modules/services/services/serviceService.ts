import { NewService, services } from "@/drizzle/schema";
import { ServiceRepository } from "@/modules/services/repositories/serviceRepository";
import { BaseService, ServiceContext } from "@/services/baseService";
import { AuditLogService } from "@/services/auditLogService";

class ServiceServiceClass extends BaseService<typeof ServiceRepository, NewService, any> {
  constructor() {
    super(ServiceRepository);
  }

  /**
   * Get service by name
   */
  async getByName(name: string) {
    return await (this.repository as any).findByName(name);
  }

  /**
   * Define filter configuration for the service
   */
  protected getFilterConfig() {
    return {
      search: { field: services.name, type: 'search' as const },
      day: { field: services.day, type: 'exact' as const },
      churchIds: { field: services.churchId, type: 'in' as const },
    };
  }

  /**
   * Define sort configuration for dynamic sorting
   */
  protected getSortConfig() {
    return {
      name: services.name,
      createdAt: services.createdAt,
      updatedAt: services.updatedAt
    };
  }

  /**
   * Define default sort configuration
   */
  protected getDefaultSort() {
    return { field: services.createdAt, direction: 'desc' as const };
  }

  /**
   * Pre-process data before creating
   */
  protected async beforeCreate(data: NewService): Promise<NewService> {
    // Add any pre-processing logic here
    return data;
  }

  /**
   * Pre-process data before updating
   */
  protected async beforeUpdate(id: number, data: Partial<NewService>): Promise<Partial<NewService>> {
    // Add any pre-processing logic here
    return data;
  }

  protected async afterCreate(data: any, ctx?: ServiceContext): Promise<NewService & { id: number }> {
    // Audit log via event
    if (ctx?.request && ctx?.userId) {
      try {
        await AuditLogService.record(ctx.request, {
          action: "CREATE",
          entity: "services",
          entityId: String(data.id),
          description: `Servicio creado: ${data.name ?? data.id}`,
          metadata: { payload: data },
          success: true,
          userId: ctx.userId,
        } as any)
      } catch (e) {
        console.error("Audit log (afterCreate) failed:", e)
      }
    }
    return data;
  }

  protected async afterUpdate(id: number, data: any, ctx?: ServiceContext): Promise<NewService & { id: number }> {
    // Audit log via event
    if (ctx?.request && ctx?.userId) {
      try {
        await AuditLogService.record(ctx.request, {
          action: "UPDATE",
          entity: "services",
          entityId: String(id),
          description: `Servicio actualizado: ${data[0].name ?? id}`,
          metadata: { payload: data },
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
          entity: "services",
          entityId: String(data.id),
          description: `Servicio eliminado: ${id}`,
          metadata: { payload: data },
          userId: ctx.userId,
        })
      } catch (e) {
        console.error("Audit log (afterDelete) failed:", e)
      }
    }
    return data;
  }
}

export const ServiceService = new ServiceServiceClass();

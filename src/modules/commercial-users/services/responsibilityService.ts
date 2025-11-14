import {NewResponsibility, responsibilities} from "@/drizzle/schema";
import {ResponsibilityRepository} from "@/modules/commercial-users/repositories/responsibilityRepository";
import {BaseService, ServiceContext} from "@/services/baseService";
import {AuditLogService} from "@/services/auditLogService";

class ResponsibilityServiceClass extends BaseService<typeof ResponsibilityRepository, NewResponsibility, any> {
  private ENTITY = "Responsabilidades-fiscales"

  constructor() {
    super(ResponsibilityRepository);
  }

  /**
   * Get responsibility by name
   */
  async getByName(name: string) {
    return await (this.repository as any).findByName(name);
  }

  /**
   * Define filter configuration for the service
   */
  protected getFilterConfig() {
    return {
      search: {field: responsibilities.name, type: 'search' as const},
      type: {field: responsibilities.name, type: 'exact' as const}
    };
  }

  /**
   * Define sort configuration for dynamic sorting
   */
  protected getSortConfig() {
    return {
      name: responsibilities.name,
      createdAt: responsibilities.createdAt,
      updatedAt: responsibilities.updatedAt
    };
  }

  /**
   * Define default sort configuration
   */
  protected getDefaultSort() {
    return {field: responsibilities.createdAt, direction: 'desc' as const};
  }

  /**
   * Pre-process data before creating
   */
  protected async beforeCreate(data: NewResponsibility): Promise<NewResponsibility> {
    // Add any pre-processing logic here
    return data;
  }

  /**
   * Pre-process data before updating
   */
  protected async beforeUpdate(id: number, data: Partial<NewResponsibility>): Promise<Partial<NewResponsibility>> {
    // Add any pre-processing logic here
    return data;
  }

  protected async afterCreate(result: NewResponsibility & {
    id: number
  }, ctx?: ServiceContext): Promise<NewResponsibility & { id: number }> {
    if (ctx?.request && ctx?.userId) {
      try {
        await AuditLogService.record(ctx.request, {
          action: "CREATE",
          entity: this.ENTITY,
          entityId: String(result.id),
          description: `Creó responsabilidad fiscal: ${result.name}`,
          metadata: {payload: result},
          userId: ctx.userId,
        })
      } catch (e) {
        console.error("Audit log (afterCreate) failed:", e)
      }
    }

    return result;
  }

  protected async afterUpdate(id: number, result: NewResponsibility & {
    id: number
  }, ctx?: ServiceContext): Promise<NewResponsibility & { id: number }> {
    if (ctx?.request && ctx?.userId) {
      try {
        await AuditLogService.record(ctx.request, {
          action: "UPDATE",
          entity: this.ENTITY,
          entityId: String(id),
          description: `Actualizó responsabilidad fiscal: ${result.name ?? id}`,
          metadata: {payload: result},
          userId: ctx.userId,
        })
      } catch (e) {
        console.error("Audit log (afterUpdate) failed:", e)
      }
    }
    return result;
  }

  protected async afterDelete(id: number, result: any, ctx?: ServiceContext): Promise<any> {
    if (ctx?.request && ctx?.userId) {
      try {
        await AuditLogService.record(ctx.request, {
          action: "DELETE",
          entity: this.ENTITY,
          entityId: String(id),
          description: `Eliminó responsabilidad fiscal: ${id}`,
          metadata: {result},
          userId: ctx.userId,
        })
      } catch (e) {
        console.error("Audit log (afterDelete) failed:", e)
      }
    }
    return result
  }
}

export const ResponsibilityService = new ResponsibilityServiceClass();

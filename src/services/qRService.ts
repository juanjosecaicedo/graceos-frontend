import {NewQR, NewTeam, qRs} from "@/drizzle/schema";
import { QRRepository } from "@/repositories/qRRepository";
import {BaseService, ServiceContext} from "@/services/baseService";
import {AuditLogService} from "@/services/auditLogService";

class QRServiceClass extends BaseService<typeof QRRepository, NewQR, any> {
  constructor() {
    super(QRRepository);
  }

  /**
   * Get qR by name
   */
  async getByName(name: string) {
    return await (this.repository as any).findByName(name);
  }

  /**
   * Define filter configuration for the service
   */
  protected getFilterConfig() {
    return {
      search: { field: qRs.name, type: 'search' as const },
      type: { field: qRs.name, type: 'exact' as const }
    };
  }

  /**
   * Define sort configuration for dynamic sorting
   */
  protected getSortConfig() {
    return {
      name: qRs.name,
      createdAt: qRs.createdAt,
      updatedAt: qRs.updatedAt
    };
  }

  /**
   * Define default sort configuration
   */
  protected getDefaultSort() {
    return { field: qRs.createdAt, direction: 'desc' as const };
  }

  /**
   * Pre-process data before creating
   */
  protected async beforeCreate(data: NewQR): Promise<NewQR> {
    // Add any pre-processing logic here
    return data;
  }

  /**
   * Pre-process data before updating
   */
  protected async beforeUpdate(id: number, data: Partial<NewQR>): Promise<Partial<NewQR>> {
    // Add any pre-processing logic here
    return data;
  }

  protected async afterCreate(data: any, ctx?: ServiceContext): Promise<NewQR & { id: number }> {
    // Audit log via event
    if (ctx?.request && ctx?.userId) {
      try {
        await AuditLogService.record(ctx.request, {
          action: "CREATE",
          entity: "qrs",
          entityId: String(data.id),
          description: `QR creado: ${data.name ?? data.id}`,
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

  protected async afterUpdate(id: number, data: any, ctx?: ServiceContext): Promise<NewQR & { id: number }> {
    // Audit log via event
    if (ctx?.request && ctx?.userId) {
      try {
        await AuditLogService.record(ctx.request, {
          action: "UPDATE",
          entity: "qrs",
          entityId: String(id),
          description: `QR actualizado: ${data.name ?? data.id}`,
          metadata: {payload: data},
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
          entity: "qrs",
          entityId: String(data.id),
          description: `QR eliminado: ${id}`,
          metadata: {payload: data},
        })
      } catch (e) {
        console.error("Audit log (afterDelete) failed:", e)
      }
    }
    return data;
  }
}

export const QRService = new QRServiceClass();

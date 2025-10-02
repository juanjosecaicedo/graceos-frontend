import {NewPaymentMethod, NewQR, paymentMethods} from "@/drizzle/schema";
import { PaymentMethodRepository } from "@/repositories/paymentMethodRepository";
import {BaseService, ServiceContext} from "@/services/baseService";
import {AuditLogService} from "@/services/auditLogService";

class PaymentMethodServiceClass extends BaseService<typeof PaymentMethodRepository, NewPaymentMethod, any> {
  constructor() {
    super(PaymentMethodRepository);
  }

  /**
   * Get paymentMethod by name
   */
  async getByName(name: string) {
    return await (this.repository as any).findByName(name);
  }

  /**
   * Define filter configuration for the service
   */
  protected getFilterConfig() {
    return {
      search: { field: paymentMethods.name, type: 'search' as const },
      type: { field: paymentMethods.name, type: 'exact' as const }
    };
  }

  /**
   * Define sort configuration for dynamic sorting
   */
  protected getSortConfig() {
    return {
      name: paymentMethods.name,
      createdAt: paymentMethods.createdAt,
      updatedAt: paymentMethods.updatedAt
    };
  }

  /**
   * Define default sort configuration
   */
  protected getDefaultSort() {
    return { field: paymentMethods.createdAt, direction: 'desc' as const };
  }

  /**
   * Pre-process data before creating
   */
  protected async beforeCreate(data: NewPaymentMethod): Promise<NewPaymentMethod> {
    // Add any pre-processing logic here
    return data;
  }

  /**
   * Pre-process data before updating
   */
  protected async beforeUpdate(id: number, data: Partial<NewPaymentMethod>): Promise<Partial<NewPaymentMethod>> {
    // Add any pre-processing logic here
    return data;
  }

  protected async afterCreate(data: any, ctx?: ServiceContext): Promise<NewPaymentMethod & { id: number }> {
    // Audit log via event
    if (ctx?.request && ctx?.userId) {
      try {
        await AuditLogService.record(ctx.request, {
          action: "CREATE",
          entity: "pymentMethods",
          entityId: String(data.id),
          description: `Método de pago creado: ${data.name ?? data.id}`,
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

  protected async afterUpdate(id: number, data: any, ctx?: ServiceContext): Promise<NewPaymentMethod & { id: number }> {
    // Audit log via event
    if (ctx?.request && ctx?.userId) {
      try {
        await AuditLogService.record(ctx.request, {
          action: "UPDATE",
          entity: "paymentMethods",
          entityId: String(id),
          description: `Método de pago actualizado: ${data[0].name ?? data.id}`,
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
          entity: "paymentMethods",
          entityId: String(data.id),
          description: `Método de pago eliminado: ${id}`,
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

export const PaymentMethodService = new PaymentMethodServiceClass();

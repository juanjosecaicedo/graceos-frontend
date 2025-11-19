import {NewInventory, inventory, NewNew} from "@/drizzle/schema";
import {InventoryRepository} from "@/repositories/inventoryRepository";
import {BaseService, ServiceContext} from "@/services/baseService";
import {AuditLogService} from "@/services/auditLogService";

class InventoryServiceClass extends BaseService<typeof InventoryRepository, NewInventory, any> {
  constructor() {
    super(InventoryRepository);
  }

  /**
   * Get inventory by name
   */
  async getByName(name: string) {
    return await (this.repository as any).findByName(name);
  }

  /**
   * Define filter configuration for the service
   */
  protected getFilterConfig() {
    return {
      search: {field: inventory.name, type: 'search' as const},
      type: {field: inventory.name, type: 'exact' as const},
      category: {field: inventory.category, type: 'exact' as const},
      location: {field: inventory.location, type: 'exact' as const},
      condition: {field: inventory.condition, type: 'exact' as const},
      churchIds: {field: inventory.churchId, type: 'in' as const},
    };
  }

  /**
   * Define sort configuration for dynamic sorting
   */
  protected getSortConfig() {
    return {
      name: inventory.name,
      createdAt: inventory.createdAt,
      updatedAt: inventory.updatedAt
    };
  }

  /**
   * Define default sort configuration
   */
  protected getDefaultSort() {
    return {field: inventory.createdAt, direction: 'desc' as const};
  }

  /**
   * Pre-process data before creating
   */
  protected async beforeCreate(data: NewInventory): Promise<NewInventory> {
    // Add any pre-processing logic here
    return data;
  }

  /**
   * Pre-process data before updating
   */
  protected async beforeUpdate(id: number, data: Partial<NewInventory>): Promise<Partial<NewInventory>> {
    // Add any pre-processing logic here
    return data;
  }

  public async getStatistics() {
    const totalAssets = await this.repository.getTotalAssets();
    const totalValue = await this.repository.getTotalValue();
    const goodConditionCount = await this.repository.getGoodConditionCount();
    const needsAttentionCount = await this.repository.getNeedsAttentionCount();

    return {
      totalAssets,
      totalValue,
      goodConditionCount,
      needsAttentionCount
    }
  }
  protected async afterCreate(data: any, ctx?: ServiceContext): Promise<NewInventory & { id: number }> {
    // Audit log via event
    if (ctx?.request && ctx?.userId) {
      try {
        await AuditLogService.record(ctx.request, {
          action: "CREATE",
          entity: "inventory",
          entityId: String(data.id),
          description: `Inventario creado: ${data.name ?? data.id}`,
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

  protected async afterUpdate(id: number, data: any, ctx?: ServiceContext): Promise<NewInventory & { id: number }> {
    console.log("ctx", ctx)
    // Audit log via event
    if (ctx?.request && ctx?.userId) {
      try {
        await AuditLogService.record(ctx.request, {
          action: "UPDATE",
          entity: "inventory",
          entityId: String(data.id),
          description: `Inventario actualizado: ${data[0].name ?? data[0].id}`,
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
          entity: "inventory",
          entityId: String(data.id),
          description: `Inventario eliminado: ${id}`,
          userId: ctx.userId,
          metadata: {payload: data},
        })
      } catch (e) {
        console.error("Audit log (afterDelete) failed:", e)
      }
    }
    return data;
  }
}

export const InventoryService = new InventoryServiceClass();

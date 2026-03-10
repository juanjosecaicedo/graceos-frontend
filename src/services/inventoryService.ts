import {NewInventory, inventory} from "@/drizzle/schema";
import {InventoryRepository} from "@/repositories/inventoryRepository";
import {BaseService} from "@/services/baseService";

class InventoryServiceClass extends BaseService<typeof InventoryRepository, NewInventory, any> {
  constructor() {
    super(InventoryRepository);
  }

  protected getEntityName(): string {
    return "Inventario";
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
}

export const InventoryService = new InventoryServiceClass();

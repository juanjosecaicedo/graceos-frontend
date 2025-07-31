import {NewInventory, inventory} from "@/drizzle/schema";
import {InventoryRepository} from "@/repositories/inventoryRepository";
import {BaseService} from "@/lib/baseService";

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
}

export const InventoryService = new InventoryServiceClass();

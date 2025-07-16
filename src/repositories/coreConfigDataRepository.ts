import { NewCoreConfigData, coreConfigData } from "@/drizzle/schema";
import { BaseRepository } from "@/lib/baseRepository";
import { SortOptions } from "@/lib/searchCriteriaBuilder";
import { eq } from "drizzle-orm";

class CoreConfigDataRepositoryClass extends BaseRepository<typeof coreConfigData, NewCoreConfigData, any> {
  constructor() {
    super(coreConfigData, coreConfigData.id);
  }

  /**
   * Find coreConfigData by name
   */
  async findByName(name: string) {
    return super.findBy(coreConfigData.name, name, 1);
  }

  /**
   * Get all coreconfigdatas with specific filter configuration and dynamic sorting
   */
  async getAll(
    page = 1, 
    perPage = 10, 
    filters: { search?: string, type?: string } = {},
    sortOptions?: SortOptions
  ) {
    const filterConfig = {
      search: { field: coreConfigData.name, type: 'search' as const },
      type: { field: coreConfigData.name, type: 'exact' as const }
    };

    const sortConfig = {
      name: coreConfigData.name,
      createdAt: coreConfigData.createdAt,
      updatedAt: coreConfigData.updatedAt
    };

    const defaultSort = { field: coreConfigData.createdAt, direction: 'desc' as const };

    return super.getAll(page, perPage, filters, filterConfig, sortOptions, sortConfig, defaultSort);
  }

  /**
   * Create or update configuration by name
   */
  async createOrUpdate(name: string, value: string) {
    const existing = await this.findByName(name);
    
    if (existing && existing.length > 0) {
      return super.update(existing[0].id, { value, updatedAt: new Date() });
    } else {
      return super.create({ name, value });
    }
  }

  /**
   * Get configuration value by name
   */
  async getValueByName(name: string): Promise<string | null> {
    const config = await this.findByName(name);
    return config && config.length > 0 ? config[0].value : null;
  }
}

export const CoreConfigDataRepository = new CoreConfigDataRepositoryClass();

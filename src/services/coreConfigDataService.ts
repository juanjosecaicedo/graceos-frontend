import { CoreConfigDataRepository } from "@/repositories/coreConfigDataRepository";
import { NewCoreConfigData } from "@/drizzle/schema";

export class CoreConfigDataService {
  /**
   * Get all configurations with pagination and filters
   */
  async getAll(page = 1, perPage = 10, filters = {}, sortOptions?: any) {
    return CoreConfigDataRepository.getAll(page, perPage, filters, sortOptions);
  }

  /**
   * Get configuration by ID
   */
  async getById(id: number) {
    return CoreConfigDataRepository.findBy(id, id, 1);
  }

  /**
   * Get configuration value by name
   */
  async getByName(name: string) {
    return CoreConfigDataRepository.getValueByName(name);
  }

  /**
   * Create new configuration
   */
  async create(data: NewCoreConfigData) {
    return CoreConfigDataRepository.create(data);
  }

  /**
   * Update configuration
   */
  async update(id: number, data: Partial<NewCoreConfigData>) {
    return CoreConfigDataRepository.update(id, data);
  }

  /**
   * Create or update configuration by name
   */
  async createOrUpdate(name: string, value: string) {
    return CoreConfigDataRepository.createOrUpdate(name, value);
  }

  /**
   * Delete configuration
   */
  async delete(id: number) {
    return CoreConfigDataRepository.delete(id);
  }

  /**
   * Get multiple configuration values by names
   */
  async getMultipleByNames(names: string[]) {
    const configs = await Promise.all(
      names.map(name => CoreConfigDataRepository.findByName(name))
    );
    
    const result: Record<string, string | null> = {};
    names.forEach((name, index) => {
      const config = configs[index];
      result[name] = config && config.length > 0 ? config[0].value : null;
    });
    
    return result;
  }

  /**
   * Bulk update configurations
   */
  async bulkCreateOrUpdate(configs: Array<{ name: string; value: string }>) {
    const results = await Promise.all(
      configs.map(config => CoreConfigDataRepository.createOrUpdate(config.name, config.value))
    );
    
    return results;
  }
}

export const coreConfigDataService = new CoreConfigDataService();
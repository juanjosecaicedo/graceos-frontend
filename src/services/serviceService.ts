import { NewService, services } from "@/drizzle/schema";
import { ServiceRepository } from "@/repositories/serviceRepository";
import { BaseService } from "@/lib/baseService";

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
      churchId: {field: services.churchId, type: 'exact' as const},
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
}

export const ServiceService = new ServiceServiceClass();

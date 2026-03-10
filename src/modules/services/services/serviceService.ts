import { NewService, services } from "@/drizzle/schema";
import { ServiceRepository } from "@/modules/services/repositories/serviceRepository";
import { BaseService } from "@/services/baseService";

class ServiceServiceClass extends BaseService<typeof ServiceRepository, NewService, any> {
  constructor() {
    super(ServiceRepository);
  }

  protected getEntityName(): string {
    return "Servicios";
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
}

export const ServiceService = new ServiceServiceClass();

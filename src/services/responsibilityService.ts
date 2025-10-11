import { NewResponsibility, responsibilities } from "@/drizzle/schema";
import { ResponsibilityRepository } from "@/repositories/responsibilityRepository";
import { BaseService } from "@/services/baseService";

class ResponsibilityServiceClass extends BaseService<typeof ResponsibilityRepository, NewResponsibility, any> {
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
      search: { field: responsibilities.name, type: 'search' as const },
      type: { field: responsibilities.name, type: 'exact' as const }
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
    return { field: responsibilities.createdAt, direction: 'desc' as const };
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
}

export const ResponsibilityService = new ResponsibilityServiceClass();

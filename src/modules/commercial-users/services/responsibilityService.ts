import {NewResponsibility, responsibilities} from "@/drizzle/schema";
import {ResponsibilityRepository} from "@/modules/commercial-users/repositories/responsibilityRepository";
import {BaseService} from "@/services/baseService";

class ResponsibilityServiceClass extends BaseService<typeof ResponsibilityRepository, NewResponsibility, any> {
  constructor() {
    super(ResponsibilityRepository);
  }

  protected getEntityName(): string {
    return "ResponsabilidadesFiscales";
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
      search: {field: responsibilities.name, type: 'search' as const},
      type: {field: responsibilities.name, type: 'exact' as const}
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
    return {field: responsibilities.createdAt, direction: 'desc' as const};
  }
}

export const ResponsibilityService = new ResponsibilityServiceClass();

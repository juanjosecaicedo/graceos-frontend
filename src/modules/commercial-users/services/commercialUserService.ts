import { NewCommercialUser, commercialUsers } from "@/drizzle/schema";
import { CommercialUserRepository } from "@/modules/commercial-users/repositories/commercialUserRepository";
import { BaseService } from "@/services/baseService";

class CommercialUserServiceClass extends BaseService<typeof CommercialUserRepository, NewCommercialUser, any> {
  constructor() {
    super(CommercialUserRepository);
  }

  /**
   * Get commercialUser by name
   */
  async getByName(name: string) {
    return await (this.repository as any).findByName(name);
  }

  /**
   * Define filter configuration for the service
   */
  protected getFilterConfig() {
    return {
      search: { field: commercialUsers.name, type: 'search' as const },
      type: { field: commercialUsers.name, type: 'exact' as const }
    };
  }

  /**
   * Define sort configuration for dynamic sorting
   */
  protected getSortConfig() {
    return {
      name: commercialUsers.name,
      createdAt: commercialUsers.createdAt,
      updatedAt: commercialUsers.updatedAt
    };
  }

  /**
   * Define default sort configuration
   */
  protected getDefaultSort() {
    return { field: commercialUsers.createdAt, direction: 'desc' as const };
  }

  /**
   * Pre-process data before creating
   */
  protected async beforeCreate(data: NewCommercialUser): Promise<NewCommercialUser> {
    // Add any pre-processing logic here
    return data;
  }

  /**
   * Pre-process data before updating
   */
  protected async beforeUpdate(id: number, data: Partial<NewCommercialUser>): Promise<Partial<NewCommercialUser>> {
    // Add any pre-processing logic here
    return data;
  }
}

export const CommercialUserService = new CommercialUserServiceClass();

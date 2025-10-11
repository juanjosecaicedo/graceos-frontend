import { NewUsersResponsibility, usersResponsibilities } from "@/drizzle/schema";
import { UsersResponsibilityRepository } from "@/repositories/usersResponsibilityRepository";
import { BaseService } from "@/services/baseService";

class UsersResponsibilityServiceClass extends BaseService<typeof UsersResponsibilityRepository, NewUsersResponsibility, any> {
  constructor() {
    super(UsersResponsibilityRepository);
  }

  /**
   * Get usersResponsibility by name
   */
  async getByName(name: string) {
    return await (this.repository as any).findByName(name);
  }

  /**
   * Define filter configuration for the service
   */
  protected getFilterConfig() {
    return {
      search: { field: usersResponsibilities.name, type: 'search' as const },
      type: { field: usersResponsibilities.name, type: 'exact' as const }
    };
  }

  /**
   * Define sort configuration for dynamic sorting
   */
  protected getSortConfig() {
    return {
      name: usersResponsibilities.name,
      createdAt: usersResponsibilities.createdAt,
      updatedAt: usersResponsibilities.updatedAt
    };
  }

  /**
   * Define default sort configuration
   */
  protected getDefaultSort() {
    return { field: usersResponsibilities.createdAt, direction: 'desc' as const };
  }

  /**
   * Pre-process data before creating
   */
  protected async beforeCreate(data: NewUsersResponsibility): Promise<NewUsersResponsibility> {
    // Add any pre-processing logic here
    return data;
  }

  /**
   * Pre-process data before updating
   */
  protected async beforeUpdate(id: number, data: Partial<NewUsersResponsibility>): Promise<Partial<NewUsersResponsibility>> {
    // Add any pre-processing logic here
    return data;
  }
}

export const UsersResponsibilityService = new UsersResponsibilityServiceClass();

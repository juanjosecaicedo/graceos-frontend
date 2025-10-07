import { NewUserChurch, userChurches } from "@/drizzle/schema";
import { UserChurchRepository } from "@/repositories/userChurchRepository";
import { BaseService } from "@/services/baseService";

class UserChurchServiceClass extends BaseService<typeof UserChurchRepository, NewUserChurch, any> {
  constructor() {
    super(UserChurchRepository);
  }


  /**
   * Define filter configuration for the service
   */
  protected getFilterConfig() {
    return {
     
    };
  }

  /**
   * Define sort configuration for dynamic sorting
   */
  protected getSortConfig() {
    return {
      createdAt: userChurches.createdAt,
      updatedAt: userChurches.updatedAt
    };
  }

  /**
   * Define default sort configuration
   */
  protected getDefaultSort() {
    return { field: userChurches.createdAt, direction: 'desc' as const };
  }

  /**
   * Pre-process data before creating
   */
  protected async beforeCreate(data: NewUserChurch): Promise<NewUserChurch> {
    // Add any pre-processing logic here
    return data;
  }

  /**
   * Pre-process data before updating
   */
  protected async beforeUpdate(id: number, data: Partial<NewUserChurch>): Promise<Partial<NewUserChurch>> {
    // Add any pre-processing logic here
    return data;
  }
}

export const UserChurchService = new UserChurchServiceClass();

import { NewCommercialUsersContactInformation, commercialUsersContactInformation } from "@/drizzle/schema";
import { CommercialUsersContactInformationRepository } from "@/modules/commercial-users/repositories/commercialUsersContactInformationRepository";
import { BaseService } from "@/services/baseService";

class CommercialUsersContactInformationServiceClass extends BaseService<typeof CommercialUsersContactInformationRepository, NewCommercialUsersContactInformation, any> {
  constructor() {
    super(CommercialUsersContactInformationRepository);
  }

  /**
   * Get commercialUsersContactInformation by name
   */
  async getByName(name: string) {
    return await (this.repository as any).findByName(name);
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
      createdAt: commercialUsersContactInformation.createdAt,
      updatedAt: commercialUsersContactInformation.updatedAt
    };
  }

  /**
   * Define default sort configuration
   */
  protected getDefaultSort() {
    return { field: commercialUsersContactInformation.createdAt, direction: 'desc' as const };
  }

  /**
   * Pre-process data before creating
   */
  protected async beforeCreate(data: NewCommercialUsersContactInformation): Promise<NewCommercialUsersContactInformation> {
    // Add any pre-processing logic here
    return data;
  }

  /**
   * Pre-process data before updating
   */
  protected async beforeUpdate(id: number, data: Partial<NewCommercialUsersContactInformation>): Promise<Partial<NewCommercialUsersContactInformation>> {
    // Add any pre-processing logic here
    return data;
  }
}

export const CommercialUsersContactInformationService = new CommercialUsersContactInformationServiceClass();

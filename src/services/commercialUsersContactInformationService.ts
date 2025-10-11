import { NewCommercialUsersContactInformation, commercialuserscontactinformations } from "@/drizzle/schema";
import { CommercialUsersContactInformationRepository } from "@/repositories/commercialUsersContactInformationRepository";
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
      search: { field: commercialuserscontactinformations.name, type: 'search' as const },
      type: { field: commercialuserscontactinformations.name, type: 'exact' as const }
    };
  }

  /**
   * Define sort configuration for dynamic sorting
   */
  protected getSortConfig() {
    return {
      name: commercialuserscontactinformations.name,
      createdAt: commercialuserscontactinformations.createdAt,
      updatedAt: commercialuserscontactinformations.updatedAt
    };
  }

  /**
   * Define default sort configuration
   */
  protected getDefaultSort() {
    return { field: commercialuserscontactinformations.createdAt, direction: 'desc' as const };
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

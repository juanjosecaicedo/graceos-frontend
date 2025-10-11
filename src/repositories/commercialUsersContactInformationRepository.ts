import { NewCommercialUsersContactInformation, commercialuserscontactinformations } from "@/drizzle/schema";
import { BaseRepository } from "@/repositories/baseRepository";
import { SortOptions } from "@/lib/searchCriteriaBuilder";

class CommercialUsersContactInformationRepositoryClass extends BaseRepository<typeof commercialuserscontactinformations, NewCommercialUsersContactInformation, any> {
  constructor() {
    super(commercialuserscontactinformations, commercialuserscontactinformations.id);
  }

  /**
   * Find commercialUsersContactInformation by name
   */
  async findByName(name: string) {
    return super.findBy(commercialuserscontactinformations.name, name, 1);
  }

  /**
   * Get all commercialuserscontactinformations with specific filter configuration and dynamic sorting
   */
  async getAll(
    page = 1, 
    perPage = 10, 
    filters: { search?: string, type?: string } = {},
    filterConfig: Record<string, { field: any; type: 'search' | 'exact'| 'in' }> = {},
    sortOptions?: SortOptions,
    sortConfig?: Record<string, any>,
    defaultSort?: { field: any; direction: 'asc' | 'desc' }
  ) {
    return super.getAll(page, perPage, filters, filterConfig, sortOptions, sortConfig, defaultSort);
  }
}

export const CommercialUsersContactInformationRepository = new CommercialUsersContactInformationRepositoryClass();

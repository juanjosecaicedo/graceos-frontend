import { NewCommercialUser, commercialUsers } from "@/drizzle/schema";
import { BaseRepository } from "@/repositories/baseRepository";
import { SortOptions } from "@/lib/searchCriteriaBuilder";

class CommercialUserRepositoryClass extends BaseRepository<typeof commercialUsers, NewCommercialUser, any> {
  constructor() {
    super(commercialUsers, commercialUsers.id);
  }

  /**
   * Find commercialUser by name
   */
  async findByName(name: string) {
    return super.findBy(commercialUsers.name, name, 1);
  }

  /**
   * Get all commercialUsers with specific filter configuration and dynamic sorting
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

export const CommercialUserRepository = new CommercialUserRepositoryClass();

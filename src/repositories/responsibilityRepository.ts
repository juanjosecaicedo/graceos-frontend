import { NewResponsibility, responsibilities } from "@/drizzle/schema";
import { BaseRepository } from "@/repositories/baseRepository";
import { SortOptions } from "@/lib/searchCriteriaBuilder";

class ResponsibilityRepositoryClass extends BaseRepository<typeof responsibilities, NewResponsibility, any> {
  constructor() {
    super(responsibilities, responsibilities.id);
  }

  /**
   * Find responsibility by name
   */
  async findByName(name: string) {
    return super.findBy(responsibilities.name, name, 1);
  }

  /**
   * Get all responsibilities with specific filter configuration and dynamic sorting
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

export const ResponsibilityRepository = new ResponsibilityRepositoryClass();

import { NewUsersResponsibility, usersResponsibilities } from "@/drizzle/schema";
import { BaseRepository } from "@/repositories/baseRepository";
import { SortOptions } from "@/lib/searchCriteriaBuilder";

class UsersResponsibilityRepositoryClass extends BaseRepository<typeof usersResponsibilities, NewUsersResponsibility, any> {
  constructor() {
    super(usersResponsibilities, usersResponsibilities.id);
  }

  /**
   * Find usersResponsibility by name
   */
  async findByName(name: string) {
    return super.findBy(usersResponsibilities.name, name, 1);
  }

  /**
   * Get all usersResponsibilities with specific filter configuration and dynamic sorting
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

export const UsersResponsibilityRepository = new UsersResponsibilityRepositoryClass();

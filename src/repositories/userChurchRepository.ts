import { NewUserChurch, userChurches } from "@/drizzle/schema";
import { BaseRepository } from "@/repositories/baseRepository";
import { SortOptions } from "@/lib/searchCriteriaBuilder";

class UserChurcheRepositoryClass extends BaseRepository<typeof userChurches, NewUserChurch, any> {
  constructor() {
    super(userChurches, userChurches.id);
  }

  

  /**
   * Get all userChurches with specific filter configuration and dynamic sorting
   */
  async getAll(
    page = 1, 
    perPage = 10, 
    filters: { search?: string, type?: string } = {},
    sortOptions?: SortOptions
  ) {
    const filterConfig = {
      
    };

    const sortConfig = {
      createdAt: userChurches.createdAt,
      updatedAt: userChurches.updatedAt
    };

    const defaultSort = { field: userChurches.createdAt, direction: 'desc' as const };

    return super.getAll(page, perPage, filters, filterConfig, sortOptions, sortConfig, defaultSort);
  }
}

export const UserChurchRepository = new UserChurcheRepositoryClass();

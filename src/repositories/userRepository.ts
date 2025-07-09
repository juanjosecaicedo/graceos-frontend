import { NewUser, users } from "@/drizzle/schema";
import { BaseRepository } from "@/lib/baseRepository";
import { SortOptions } from "@/lib/searchCriteriaBuilder";

class UserRepositoryClass extends BaseRepository<typeof users, NewUser, any> {
  constructor() {
    super(users, users.id);
  }

  /**
   * Find user by email
   */
  async findByEmail(email: string) {
    return super.findBy(users.email, email, 1);
  }

  /**
   * Get all users with specific filter configuration and dynamic sorting
   */
  async getAll(
    page = 1, 
    perPage = 10, 
    filters: { search?: string, status?: string } = {},
    sortOptions?: SortOptions
  ) {
    const filterConfig = {
      search: { field: users.email, type: 'search' as const },
      status: { field: users.status, type: 'exact' as const }
    };

    const sortConfig = {
      email: users.email,
      status: users.status,
      createdAt: users.createdAt,
      updatedAt: users.updatedAt
    };

    const defaultSort = { field: users.createdAt, direction: 'desc' as const };

    return super.getAll(page, perPage, filters, filterConfig, sortOptions, sortConfig, defaultSort);
  }
}

export const UserRepository = new UserRepositoryClass();

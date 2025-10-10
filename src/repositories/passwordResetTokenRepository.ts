import { NewPasswordResetToken, passwordResetTokens } from "@/drizzle/schema";
import { BaseRepository } from "@/repositories/baseRepository";
import { SortOptions } from "@/lib/searchCriteriaBuilder";

class PasswordResetTokenRepositoryClass extends BaseRepository<typeof passwordResetTokens, NewPasswordResetToken, any> {
  constructor() {
    super(passwordResetTokens, passwordResetTokens.id);
  }

  /**
   * Find passwordResetToken by id
   */
  async findById(id: number) {
    return super.findBy(passwordResetTokens.id, id, 1);
  }

  /**
   * Get all passwordResetTokens with specific filter configuration and dynamic sorting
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

export const PasswordResetTokenRepository = new PasswordResetTokenRepositoryClass();

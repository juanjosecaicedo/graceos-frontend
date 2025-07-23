import { NewExpenseCategory, expenseCategories } from "@/drizzle/schema";
import { BaseRepository } from "@/lib/baseRepository";
import { SortOptions } from "@/lib/searchCriteriaBuilder";

class ExpenseCategoryRepositoryClass extends BaseRepository<typeof expenseCategories, NewExpenseCategory, any> {
  constructor() {
    super(expenseCategories, expenseCategories.id);
  }

  /**
   * Find expenseCategory by name
   */
  async findByName(name: string) {
    return super.findBy(expenseCategories.name, name, 1);
  }

  /**
   * Get all expenseCategories with specific filter configuration and dynamic sorting
   */
  async getAll(
    page = 1, 
    perPage = 10, 
    filters: { search?: string, type?: string } = {},
    sortOptions?: SortOptions
  ) {
    const filterConfig = {
      search: { field: expenseCategories.name, type: 'search' as const },
      type: { field: expenseCategories.name, type: 'exact' as const }
    };

    const sortConfig = {
      name: expenseCategories.name,
      createdAt: expenseCategories.createdAt,
      updatedAt: expenseCategories.updatedAt
    };

    const defaultSort = { field: expenseCategories.createdAt, direction: 'desc' as const };

    return super.getAll(page, perPage, filters, filterConfig, sortOptions, sortConfig, defaultSort);
  }
}

export const ExpenseCategoryRepository = new ExpenseCategoryRepositoryClass();

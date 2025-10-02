import { NewExpenseCategory, expenseCategories } from "@/drizzle/schema";
import { BaseRepository } from "@/repositories/baseRepository";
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
    filters:Record<string, any> = {},
    filterConfig: Record<string, { field: any; type: 'search' | 'exact' }> = {},
    sortOptions?: SortOptions
  ) {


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

import {NewIncomeCategory, incomeCategories} from "@/drizzle/schema";
import {BaseRepository} from "@/lib/baseRepository";
import {SortOptions} from "@/lib/searchCriteriaBuilder";

class IncomeCategoryRepositoryClass extends BaseRepository<typeof incomeCategories, NewIncomeCategory, any> {
  constructor() {
    super(incomeCategories, incomeCategories.id);
  }

  /**
   * Find incomeCategory by name
   */
  async findByName(name: string) {
    return super.findBy(incomeCategories.name, name, 1);
  }

  /**
   * Get all incomeCategories with specific filter configuration and dynamic sorting
   */
  async getAll(
    page = 1,
    perPage = 10,
    filters: { search?: string, type?: string } = {},
    sortOptions?: SortOptions
  ) {
    const filterConfig = {
      search: {field: incomeCategories.name, type: 'search' as const},
      visible: {field: incomeCategories.visible, type: 'exact' as const},
      color: {field: incomeCategories.color, type: 'exact' as const},
      description: {field: incomeCategories.description, type: 'exact' as const},
    };

    const sortConfig = {
      name: incomeCategories.name,
      createdAt: incomeCategories.createdAt,
      updatedAt: incomeCategories.updatedAt
    };

    const defaultSort = {field: incomeCategories.createdAt, direction: 'desc' as const};
    console.log(filterConfig)
    return super.getAll(page, perPage, filters, filterConfig, sortOptions, sortConfig, defaultSort);
  }
}

export const IncomeCategoryRepository = new IncomeCategoryRepositoryClass();

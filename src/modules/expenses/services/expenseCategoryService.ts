import { NewExpenseCategory, expenseCategories } from "@/drizzle/schema";
import { ExpenseCategoryRepository } from "@/modules/expenses/repositories/expenseCategoryRepository";
import { BaseService } from "@/services/baseService";

class ExpenseCategoryServiceClass extends BaseService<typeof ExpenseCategoryRepository, NewExpenseCategory, any> {
  constructor() {
    super(ExpenseCategoryRepository);
  }

  /**
   * Get expenseCategory by name
   */
  async getByName(name: string) {
    return await (this.repository as any).findByName(name);
  }

  /**
   * Define filter configuration for the service
   */
  protected getFilterConfig() {
    return {
      search: { field: expenseCategories.name, type: 'search' as const },
      name: { field: expenseCategories.name, type: 'exact' as const },
      color: { field: expenseCategories.color, type: 'exact' as const },
      visible: { field: expenseCategories.visible, type: 'exact' as const },
      churchId: { field: expenseCategories.churchId, type: 'exact' as const },
    };
  }

  /**
   * Define sort configuration for dynamic sorting
   */
  protected getSortConfig() {
    return {
      name: expenseCategories.name,
      createdAt: expenseCategories.createdAt,
      updatedAt: expenseCategories.updatedAt
    };
  }

  /**
   * Define default sort configuration
   */
  protected getDefaultSort() {
    return { field: expenseCategories.createdAt, direction: 'desc' as const };
  }

  /**
   * Pre-process data before creating
   */
  protected async beforeCreate(data: NewExpenseCategory): Promise<NewExpenseCategory> {
    // Add any pre-processing logic here
    return data;
  }

  /**
   * Pre-process data before updating
   */
  protected async beforeUpdate(id: number, data: Partial<NewExpenseCategory>): Promise<Partial<NewExpenseCategory>> {
    // Add any pre-processing logic here
    return data;
  }
}

export const ExpenseCategoryService = new ExpenseCategoryServiceClass();

import { NewExpense, expenses } from "@/drizzle/schema";
import { ExpenseRepository } from "@/repositories/expenseRepository";
import { BaseService } from "@/lib/baseService";

class ExpenseServiceClass extends BaseService<typeof ExpenseRepository, NewExpense, any> {
  constructor() {
    super(ExpenseRepository);
  }

  /**
   * Get expense by name
   */
  async getByName(name: string) {
    return await (this.repository as any).findByName(name);
  }

  /**
   * Define filter configuration for the service
   */
  protected getFilterConfig() {
    return {
      search: { field: expenses.name, type: 'search' as const },
      type: { field: expenses.name, type: 'exact' as const }
    };
  }

  /**
   * Define sort configuration for dynamic sorting
   */
  protected getSortConfig() {
    return {
      name: expenses.name,
      createdAt: expenses.createdAt,
      updatedAt: expenses.updatedAt
    };
  }

  /**
   * Define default sort configuration
   */
  protected getDefaultSort() {
    return { field: expenses.createdAt, direction: 'desc' as const };
  }

  /**
   * Pre-process data before creating
   */
  protected async beforeCreate(data: NewExpense): Promise<NewExpense> {
    // Add any pre-processing logic here
    return data;
  }

  /**
   * Pre-process data before updating
   */
  protected async beforeUpdate(id: number, data: Partial<NewExpense>): Promise<Partial<NewExpense>> {
    // Add any pre-processing logic here
    return data;
  }
}

export const ExpenseService = new ExpenseServiceClass();

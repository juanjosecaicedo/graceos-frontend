import { NewIncome, incomes } from "@/drizzle/schema";
import { IncomeRepository } from "@/repositories/incomeRepository";
import { BaseService } from "@/lib/baseService";

class IncomeServiceClass extends BaseService<typeof IncomeRepository, NewIncome, any> {
  constructor() {
    super(IncomeRepository);
  }

  /**
   * Get income by name
   */
  async getByName(name: string) {
    return await (this.repository as any).findByName(name);
  }

  /**
   * Define filter configuration for the service
   */
  protected getFilterConfig() {
    return {
      search: { field: incomes.name, type: 'search' as const },
      type: { field: incomes.name, type: 'exact' as const }
    };
  }

  /**
   * Define sort configuration for dynamic sorting
   */
  protected getSortConfig() {
    return {
      name: incomes.name,
      createdAt: incomes.createdAt,
      updatedAt: incomes.updatedAt
    };
  }

  /**
   * Define default sort configuration
   */
  protected getDefaultSort() {
    return { field: incomes.createdAt, direction: 'desc' as const };
  }

  /**
   * Pre-process data before creating
   */
  protected async beforeCreate(data: NewIncome): Promise<NewIncome> {
    // Add any pre-processing logic here
    return data;
  }

  /**
   * Pre-process data before updating
   */
  protected async beforeUpdate(id: number, data: Partial<NewIncome>): Promise<Partial<NewIncome>> {
    // Add any pre-processing logic here
    return data;
  }
}

export const IncomeService = new IncomeServiceClass();

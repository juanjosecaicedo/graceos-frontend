import { NewIncomeCategory, incomeCategories } from "@/drizzle/schema";
import { IncomeCategoryRepository } from "@/modules/incomes/repositories/incomeCategoryRepository";
import { BaseService } from "@/services/baseService";

class IncomeCategoryServiceClass extends BaseService<typeof IncomeCategoryRepository, NewIncomeCategory, any> {
  constructor() {
    super(IncomeCategoryRepository);
  }

  /**
   * Get incomeCategory by name
   */
  async getByName(name: string) {
    return await (this.repository as any).findByName(name);
  }

  /**
   * Define filter configuration for the service
   */
  protected getFilterConfig() {
    return {
      search: { field: incomeCategories.name, type: 'search' as const },
      name: { field: incomeCategories.name, type: 'exact' as const },
      color: {field: incomeCategories.color, type: 'exact' as const},
      visible: {field: incomeCategories.visible, type: 'exact' as const},
      churchId: {field: incomeCategories.churchId, type: 'exact' as const}
    };
  }

  /**
   * Define sort configuration for dynamic sorting
   */
  protected getSortConfig() {
    return {
      name: incomeCategories.name,
      createdAt: incomeCategories.createdAt,
      updatedAt: incomeCategories.updatedAt
    };
  }

  /**
   * Define default sort configuration
   */
  protected getDefaultSort() {
    return { field: incomeCategories.createdAt, direction: 'desc' as const };
  }

  /**
   * Pre-process data before creating
   */
  protected async beforeCreate(data: NewIncomeCategory): Promise<NewIncomeCategory> {
    // Add any pre-processing logic here
    return data;
  }

  /**
   * Pre-process data before updating
   */
  protected async beforeUpdate(id: number, data: Partial<NewIncomeCategory>): Promise<Partial<NewIncomeCategory>> {
    // Add any pre-processing logic here
    return data;
  }
}

export const IncomeCategoryService = new IncomeCategoryServiceClass();

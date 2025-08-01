import { NewNew, news } from "@/drizzle/schema";
import { NewRepository } from "@/repositories/newRepository";
import { BaseService } from "@/lib/baseService";

class NewServiceClass extends BaseService<typeof NewRepository, NewNew, any> {
  constructor() {
    super(NewRepository);
  }

  /**
   * Get new by name
   */
  async getByName(name: string) {
    return await (this.repository as any).findByName(name);
  }

  /**
   * Define filter configuration for the service
   */
  protected getFilterConfig() {
    return {
      search: { field: news.title, type: 'search' as const },
      type: { field: news.title, type: 'exact' as const }
    };
  }

  /**
   * Define sort configuration for dynamic sorting
   */
  protected getSortConfig() {
    return {
      name: news.title,
      createdAt: news.createdAt,
      updatedAt: news.updatedAt
    };
  }

  /**
   * Define default sort configuration
   */
  protected getDefaultSort() {
    return { field: news.createdAt, direction: 'desc' as const };
  }

  /**
   * Pre-process data before creating
   */
  protected async beforeCreate(data: NewNew): Promise<NewNew> {
    // Add any pre-processing logic here
    return data;
  }

  /**
   * Pre-process data before updating
   */
  protected async beforeUpdate(id: number, data: Partial<NewNew>): Promise<Partial<NewNew>> {
    // Add any pre-processing logic here
    return data;
  }
}

export const NewService = new NewServiceClass();

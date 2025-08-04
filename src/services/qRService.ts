import { NewQR, qRs } from "@/drizzle/schema";
import { QRRepository } from "@/repositories/qRRepository";
import { BaseService } from "@/lib/baseService";

class QRServiceClass extends BaseService<typeof QRRepository, NewQR, any> {
  constructor() {
    super(QRRepository);
  }

  /**
   * Get qR by name
   */
  async getByName(name: string) {
    return await (this.repository as any).findByName(name);
  }

  /**
   * Define filter configuration for the service
   */
  protected getFilterConfig() {
    return {
      search: { field: qRs.name, type: 'search' as const },
      type: { field: qRs.name, type: 'exact' as const }
    };
  }

  /**
   * Define sort configuration for dynamic sorting
   */
  protected getSortConfig() {
    return {
      name: qRs.name,
      createdAt: qRs.createdAt,
      updatedAt: qRs.updatedAt
    };
  }

  /**
   * Define default sort configuration
   */
  protected getDefaultSort() {
    return { field: qRs.createdAt, direction: 'desc' as const };
  }

  /**
   * Pre-process data before creating
   */
  protected async beforeCreate(data: NewQR): Promise<NewQR> {
    // Add any pre-processing logic here
    return data;
  }

  /**
   * Pre-process data before updating
   */
  protected async beforeUpdate(id: number, data: Partial<NewQR>): Promise<Partial<NewQR>> {
    // Add any pre-processing logic here
    return data;
  }
}

export const QRService = new QRServiceClass();

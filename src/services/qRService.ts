import {NewQR, qRs} from "@/drizzle/schema";
import { QRRepository } from "@/repositories/qRRepository";
import {BaseService} from "@/services/baseService";

class QRServiceClass extends BaseService<typeof QRRepository, NewQR, any> {
  constructor() {
    super(QRRepository);
  }

  protected getEntityName(): string {
    return "QRs";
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
}

export const QRService = new QRServiceClass();

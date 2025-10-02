import { NewQR, qRs } from "@/drizzle/schema";
import { BaseRepository } from "@/repositories/baseRepository";
import { SortOptions } from "@/lib/searchCriteriaBuilder";

class QRRepositoryClass extends BaseRepository<typeof qRs, NewQR, any> {
  constructor() {
    super(qRs, qRs.id);
  }

  /**
   * Find qR by name
   */
  async findByName(name: string) {
    return super.findBy(qRs.name, name, 1);
  }

  /**
   * Get all qRs with specific filter configuration and dynamic sorting
   */
  async getAll(
    page = 1, 
    perPage = 10, 
    filters: { search?: string, type?: string } = {},
    sortOptions?: SortOptions
  ) {
    const filterConfig = {
      search: { field: qRs.name, type: 'search' as const },
      type: { field: qRs.name, type: 'exact' as const }
    };

    const sortConfig = {
      name: qRs.name,
      createdAt: qRs.createdAt,
      updatedAt: qRs.updatedAt
    };

    const defaultSort = { field: qRs.createdAt, direction: 'desc' as const };

    return super.getAll(page, perPage, filters, filterConfig, sortOptions, sortConfig, defaultSort);
  }
}

export const QRRepository = new QRRepositoryClass();

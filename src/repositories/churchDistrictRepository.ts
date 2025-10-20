import { NewChurchDistrict, churchDistricts } from "@/drizzle/schema";
import { BaseRepository } from "@/repositories/baseRepository";
import { SortOptions } from "@/lib/searchCriteriaBuilder";

class ChurchDistrictRepositoryClass extends BaseRepository<typeof churchDistricts, NewChurchDistrict, any> {
  constructor() {
    super(churchDistricts, churchDistricts.id);
  }

  /**
   * Get all churchDistricts with specific filter configuration and dynamic sorting
   */
  async getAll(
    page = 1, 
    perPage = 10, 
    filters: { search?: string, type?: string } = {},
    filterConfig: Record<string, { field: any; type: 'search' | 'exact'| 'in' }> = {},
    sortOptions?: SortOptions,
    sortConfig?: Record<string, any>,
    defaultSort?: { field: any; direction: 'asc' | 'desc' }
  ) {
    return super.getAll(page, perPage, filters, filterConfig, sortOptions, sortConfig, defaultSort);
  }
}

export const ChurchDistrictRepository = new ChurchDistrictRepositoryClass();

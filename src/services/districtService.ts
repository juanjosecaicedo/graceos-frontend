import { NewDistrict, districts } from "@/drizzle/schema";
import { DistrictRepository } from "@/repositories/districtRepository";
import { BaseService } from "@/services/baseService";

class DistrictServiceClass extends BaseService<typeof DistrictRepository, NewDistrict, any> {
  constructor() {
    super(DistrictRepository);
  }

  /**
   * Get district by name
   */
  async getByName(name: string) {
    return await (this.repository as any).findByName(name);
  }

  /**
   * Define filter configuration for the service
   */
  protected getFilterConfig() {
    return {
      search: { field: districts.name, type: 'search' as const },
      type: { field: districts.name, type: 'exact' as const }
    };
  }

  /**
   * Define sort configuration for dynamic sorting
   */
  protected getSortConfig() {
    return {
      name: districts.name,
      createdAt: districts.createdAt,
      updatedAt: districts.updatedAt
    };
  }

  /**
   * Define default sort configuration
   */
  protected getDefaultSort() {
    return { field: districts.createdAt, direction: 'desc' as const };
  }

  /**
   * Pre-process data before creating
   */
  protected async beforeCreate(data: NewDistrict): Promise<NewDistrict> {
    // Add any pre-processing logic here
    return data;
  }

  /**
   * Pre-process data before updating
   */
  protected async beforeUpdate(id: number, data: Partial<NewDistrict>): Promise<Partial<NewDistrict>> {
    // Add any pre-processing logic here
    return data;
  }
}

export const DistrictService = new DistrictServiceClass();

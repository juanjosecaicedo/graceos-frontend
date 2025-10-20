import { NewChurchDistrict, churchDistricts } from "@/drizzle/schema";
import { ChurchDistrictRepository } from "@/repositories/churchDistrictRepository";
import { BaseService } from "@/services/baseService";

class ChurchDistrictServiceClass extends BaseService<typeof ChurchDistrictRepository, NewChurchDistrict, any> {
  constructor() {
    super(ChurchDistrictRepository);
  }

  /**
   * Get churchDistrict by name
   */
  async getByName(name: string) {
    return await (this.repository as any).findByName(name);
  }

  /**
   * Define filter configuration for the service
   */
  protected getFilterConfig() {
    return {

    };
  }

  /**
   * Define sort configuration for dynamic sorting
   */
  protected getSortConfig() {
    return {
      createdAt: churchDistricts.createdAt,
      updatedAt: churchDistricts.updatedAt
    };
  }

  /**
   * Define default sort configuration
   */
  protected getDefaultSort() {
    return { field: churchDistricts.createdAt, direction: 'desc' as const };
  }

  /**
   * Pre-process data before creating
   */
  protected async beforeCreate(data: NewChurchDistrict): Promise<NewChurchDistrict> {
    // Add any pre-processing logic here
    return data;
  }

  /**
   * Pre-process data before updating
   */
  protected async beforeUpdate(id: number, data: Partial<NewChurchDistrict>): Promise<Partial<NewChurchDistrict>> {
    // Add any pre-processing logic here
    return data;
  }
}

export const ChurchDistrictService = new ChurchDistrictServiceClass();

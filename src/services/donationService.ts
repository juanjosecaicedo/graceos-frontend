import { NewDonation, donations } from "@/drizzle/schema";
import { DonationRepository } from "@/repositories/donationRepository";
import { BaseService } from "@/lib/baseService";

class DonationServiceClass extends BaseService<typeof DonationRepository, NewDonation, any> {
  constructor() {
    super(DonationRepository);
  }

  /**
   * Define filter configuration for the service
   */
  protected getFilterConfig() {
    return {
      search: { field: donations.note, type: 'search' as const },
      type: { field: donations.note, type: 'exact' as const }
    };
  }

  /**
   * Define sort configuration for dynamic sorting
   */
  protected getSortConfig() {
    return {
      createdAt: donations.createdAt,
      updatedAt: donations.updatedAt
    };
  }

  /**
   * Define default sort configuration
   */
  protected getDefaultSort() {
    return { field: donations.createdAt, direction: 'desc' as const };
  }

  /**
   * Pre-process data before creating
   */
  protected async beforeCreate(data: NewDonation): Promise<NewDonation> {
    // Add any pre-processing logic here
    return data;
  }

  /**
   * Pre-process data before updating
   */
  protected async beforeUpdate(id: number, data: Partial<NewDonation>): Promise<Partial<NewDonation>> {
    // Add any pre-processing logic here
    return data;
  }
}

export const DonationService = new DonationServiceClass();

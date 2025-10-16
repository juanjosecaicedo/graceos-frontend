import {NewDonationCampaign, donationCampaigns, donationCampaignCategories} from "@/drizzle/schema";
import { DonationCampaignRepository } from "@/repositories/donationCampaignRepository";
import { BaseService } from "@/services/baseService";

class FundraisingCampaignServiceClass extends BaseService<typeof DonationCampaignRepository, NewDonationCampaign, any> {
  constructor() {
    super(DonationCampaignRepository);
  }

  /**
   * Get donationCampaigns by name
   */
  async getByName(name: string) {
    return await (this.repository as any).findByName(name);
  }

  /**
   * Define filter configuration for the service
   */
  protected getFilterConfig() {
    return {
      search: { field: donationCampaigns.name, type: 'search' as const },
      churchId: { field: donationCampaignCategories.churchId, type: 'exact' as const },
      churchIds: { field: donationCampaigns.churchId, type: 'in' as const }
    };
  }

  /**
   * Define sort configuration for dynamic sorting
   */
  protected getSortConfig() {
    return {
      name: donationCampaigns.name,
      createdAt: donationCampaigns.createdAt,
      updatedAt: donationCampaigns.updatedAt
    };
  }

  /**
   * Define default sort configuration
   */
  protected getDefaultSort() {
    return { field: donationCampaigns.createdAt, direction: 'desc' as const };
  }

  /**
   * Pre-process data before creating
   */
  protected async beforeCreate(data: NewDonationCampaign): Promise<NewDonationCampaign> {
    // Add any pre-processing logic here
    return data;
  }

  /**
   * Pre-process data before updating
   */
  protected async beforeUpdate(id: number, data: Partial<NewDonationCampaign>): Promise<Partial<NewDonationCampaign>> {
    // Add any pre-processing logic here
    return data;
  }
}

export const DonationCampaignService = new FundraisingCampaignServiceClass();

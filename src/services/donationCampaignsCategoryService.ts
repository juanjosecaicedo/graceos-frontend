import { NewDonationCampaignCategory, donationCampaignCategories } from "@/drizzle/schema";
import { DonationCampaignsCategoryRepository } from "@/repositories/donationCampaignsCategoryRepository";
import { BaseService } from "@/services/baseService";

class FundraisingCampaignsCategoryServiceClass extends BaseService<typeof DonationCampaignsCategoryRepository, NewDonationCampaignCategory, any> {
  constructor() {
    super(DonationCampaignsCategoryRepository);
  }

  /**
   * Get fundraisingCampaignsCategory by name
   */
  async getByName(name: string) {
    return await (this.repository as any).findByName(name);
  }

  /**
   * Define filter configuration for the service
   */
  protected getFilterConfig() {
    return {
      search: { field: donationCampaignCategories.name, type: 'search' as const },
      visible: { field: donationCampaignCategories.visible, type: 'exact' as const },
      color: { field: donationCampaignCategories.color, type: 'exact' as const },
      churchId: { field: donationCampaignCategories.churchId, type: 'exact' as const },
    };
  }

  /**
   * Define sort configuration for dynamic sorting
   */
  protected getSortConfig() {
    return {
      name: donationCampaignCategories.name,
      createdAt: donationCampaignCategories.createdAt,
      updatedAt: donationCampaignCategories.updatedAt
    };
  }

  /**
   * Define default sort configuration
   */
  protected getDefaultSort() {
    return { field: donationCampaignCategories.createdAt, direction: 'desc' as const };
  }

  /**
   * Pre-process data before creating
   */
  protected async beforeCreate(data: NewDonationCampaignCategory): Promise<NewDonationCampaignCategory> {
    // Add any pre-processing logic here
    return data;
  }

  /**
   * Pre-process data before updating
   */
  protected async beforeUpdate(id: number, data: Partial<NewDonationCampaignCategory>): Promise<Partial<NewDonationCampaignCategory>> {
    // Add any pre-processing logic here
    return data;
  }
}

export const DonationCampaignsCategoryService = new FundraisingCampaignsCategoryServiceClass();

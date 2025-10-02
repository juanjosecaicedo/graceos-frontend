import { NewDonationCampaignCategory, donationCampaignCategories } from "@/drizzle/schema";
import { BaseRepository } from "@/repositories/baseRepository";
import { SortOptions } from "@/lib/searchCriteriaBuilder";

class FundraisingCampaignsCategoryRepositoryClass extends BaseRepository<typeof donationCampaignCategories, NewDonationCampaignCategory, any> {
  constructor() {
    super(donationCampaignCategories, donationCampaignCategories.id);
  }

  /**
   * Find donationCampaignCategories by name
   */
  async findByName(name: string) {
    return super.findBy(donationCampaignCategories.name, name, 1);
  }

  /**
   * Get all fundraisingCampaignsCategories with specific filter configuration and dynamic sorting
   */
  async getAll(
    page = 1, 
    perPage = 10,
    filters:Record<string, any> = {},
    filterConfig: Record<string, { field: any; type: 'search' | 'exact' }> = {},
    sortOptions?: SortOptions
  ) {

    const sortConfig = {
      name: donationCampaignCategories.name,
      createdAt: donationCampaignCategories.createdAt,
      updatedAt: donationCampaignCategories.updatedAt
    };

    const defaultSort = { field: donationCampaignCategories.createdAt, direction: 'desc' as const };

    return super.getAll(page, perPage, filters, filterConfig, sortOptions, sortConfig, defaultSort);
  }
}

export const DonationCampaignsCategoryRepository = new FundraisingCampaignsCategoryRepositoryClass();

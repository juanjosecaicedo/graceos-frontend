import { NewDonationCampaignCategory, donationCampaignCategories } from "@/drizzle/schema";
import { BaseRepository } from "@/lib/baseRepository";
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
    filters: { search?: string, type?: string } = {},
    sortOptions?: SortOptions
  ) {
    const filterConfig = {
      search: { field: donationCampaignCategories.name, type: 'search' as const },
      visible: { field: donationCampaignCategories.visible, type: 'exact' as const }
    };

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

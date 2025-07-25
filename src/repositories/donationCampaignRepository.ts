import { NewDonationCampaign, donationCampaigns } from "@/drizzle/schema";
import { BaseRepository } from "@/lib/baseRepository";
import { SortOptions } from "@/lib/searchCriteriaBuilder";

class FundraisingCampaignRepositoryClass extends BaseRepository<typeof donationCampaigns, NewDonationCampaign, any> {
  constructor() {
    super(donationCampaigns, donationCampaigns.id);
  }

  /**
   * Find fundraisingCampaign by name
   */
  async findByName(name: string) {
    return super.findBy(donationCampaigns.name, name, 1);
  }

  /**
   * Get all fundraisingCampaigns with specific filter configuration and dynamic sorting
   */
  async getAll(
    page = 1, 
    perPage = 10, 
    filters: { search?: string, type?: string } = {},
    sortOptions?: SortOptions
  ) {
    const filterConfig = {
      search: { field: donationCampaigns.name, type: 'search' as const },
      type: { field: donationCampaigns.name, type: 'exact' as const }
    };

    const sortConfig = {
      name: donationCampaigns.name,
      createdAt: donationCampaigns.createdAt,
      updatedAt: donationCampaigns.updatedAt
    };

    const defaultSort = { field: donationCampaigns.createdAt, direction: 'desc' as const };

    return super.getAll(page, perPage, filters, filterConfig, sortOptions, sortConfig, defaultSort);
  }
}

export const DonationCampaignRepository = new FundraisingCampaignRepositoryClass();

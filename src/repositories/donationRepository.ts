import { NewDonation, donations } from "@/drizzle/schema";
import { BaseRepository } from "@/lib/baseRepository";
import { SortOptions } from "@/lib/searchCriteriaBuilder";

class DonationRepositoryClass extends BaseRepository<typeof donations, NewDonation, any> {
  constructor() {
    super(donations, donations.id);
  }

  /**
   * Get all donations with specific filter configuration and dynamic sorting
   */
  async getAll(
    page = 1, 
    perPage = 10, 
    filters: { search?: string, type?: string } = {},
    sortOptions?: SortOptions
  ) {
    const filterConfig = {
      search: { field: donations.note, type: 'search' as const },
      type: { field: donations.note, type: 'exact' as const }
    };

    const sortConfig = {
      createdAt: donations.createdAt,
      updatedAt: donations.updatedAt
    };

    const defaultSort = { field: donations.createdAt, direction: 'desc' as const };

    return super.getAll(page, perPage, filters, filterConfig, sortOptions, sortConfig, defaultSort);
  }
}

export const DonationRepository = new DonationRepositoryClass();

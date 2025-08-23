import {NewDonationCampaign, donationCampaigns, donations} from "@/drizzle/schema";
import {BaseRepository} from "@/lib/baseRepository";
import {getTotalCount, SearchCriteriaBuilder, SortOptions} from "@/lib/searchCriteriaBuilder";
import {db} from "@/drizzle/db";
import {eq, sql} from "drizzle-orm";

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
      search: {field: donationCampaigns.name, type: 'search' as const},
      name: {field: donationCampaigns.name, type: 'exact' as const},
      categoryId: {field: donationCampaigns.categoryId, type: 'exact' as const},
    };

    const sortConfig = {
      name: donationCampaigns.name,
      categoryId: donationCampaigns.categoryId,
      createdAt: donationCampaigns.createdAt,
      updatedAt: donationCampaigns.updatedAt
    };

    const defaultSort = {field: donationCampaigns.createdAt, direction: 'desc' as const};

    const criteria = SearchCriteriaBuilder.create(
      {page, perPage},
      filters,
      filterConfig,
      sortOptions,
      sortConfig,
      defaultSort
    );

    let query = db.select({
      id: this.table.id,
      categoryId: this.table.categoryId,
      name: this.table.name,
      description: this.table.description,
      goal: this.table.goal,
      startDate: this.table.startDate,
      endDate: this.table.endDate,
      createdAt: this.table.createdAt,
      updatedAt: this.table.updatedAt,
      totalCollected: sql<number>`COALESCE(SUM(${donations.amount}), 0)`.as('totalCollected'),
      totalDonations: sql<number>`COUNT(${donations.id})`.as('totalDonations'),
      percentage: sql<number>`
          CASE
            WHEN ${this.table.goal} > 0
            THEN ROUND((COALESCE(SUM(${donations.amount}), 0) / ${this.table.goal}) * 100, 2)
          ELSE 0
          END
      `.as("percentage"),
    }).from(this.table)
      .leftJoin(donations, eq(this.table.id, donations.campaignId))
      .groupBy(this.table.id);


    if (criteria.where) {
      query = query.where(criteria.where) as any;
    }
    // Add ordering from criteria
    if (criteria.orderBy && criteria.orderBy.length > 0) {
      query = query.orderBy(...criteria.orderBy) as any;
    }

    // Apply pagination
    const finalQuery = query.limit(criteria.limit).offset(criteria.offset);

    const data = await finalQuery;

    // Get total count
    const total = await getTotalCount(db, this.table, criteria.where);

    return {
      data,
      total,
      page,
      perPage
    }
  }
}

export const DonationCampaignRepository = new FundraisingCampaignRepositoryClass();

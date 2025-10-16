import {
  NewDonationCampaign,
  donationCampaigns,
  donations,
  donationCampaignCategories, churches
} from "@/drizzle/schema";
import {BaseRepository} from "@/repositories/baseRepository";
import {SearchCriteriaBuilder, SortOptions} from "@/lib/searchCriteriaBuilder";
import {db} from "@/drizzle/db";
import {and, eq, sql} from "drizzle-orm";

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
    filters:Record<string, any> = {},
    filterConfig: Record<string, { field: any; type: 'search' | 'exact'|'in' }> = {},
    sortOptions?: SortOptions
  ) {

    const hasChurchIdFilter = filters.churchId !== undefined && filters.churchId !== null && filters.churchId !== '';
    delete filterConfig.churchId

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
      churchId: this.table.churchId,
      church: {
        id: churches.id,
        name: churches.name,
        address: churches.address,
        city: churches.city,
        state: churches.state,
      }
    }).from(this.table)
      .leftJoin(churches, eq(donationCampaigns.churchId, churches.id))
      .innerJoin(donationCampaignCategories, eq(this.table.categoryId, donationCampaignCategories.id))
      .leftJoin(donations, eq(this.table.id, donations.campaignId))
      .groupBy(this.table.id);


    const whereConditions = [];

    if (criteria.where) {
      query = query.where(criteria.where) as any;
    }

    if (criteria.where) {
      whereConditions.push(criteria.where);
    }

    if (hasChurchIdFilter) {
      whereConditions.push(eq(donationCampaignCategories.churchId, filters.churchId));
    }

    if (whereConditions.length > 0) {
      query = query.where(and(...whereConditions)) as any;
    }

    // Add ordering from criteria
    if (criteria.orderBy && criteria.orderBy.length > 0) {
      query = query.orderBy(...criteria.orderBy) as any;
    }

    // Apply pagination
    const finalQuery = query.limit(criteria.limit).offset(criteria.offset);
    const data = await finalQuery;

    // Get total count
    let totalQuery = this.db.select({ count: sql<number>`count(*)` })
      .from(this.table)
      .innerJoin(donationCampaignCategories, eq(this.table.categoryId, donationCampaignCategories.id));
    if (whereConditions.length > 0) {
      totalQuery = totalQuery.where(and(...whereConditions)) as any;
    }

    const totalResult = await totalQuery;
    const total = totalResult[0].count;

    return {
      data,
      total,
      page,
      perPage
    }
  }
}

export const DonationCampaignRepository = new FundraisingCampaignRepositoryClass();

import {
  NewDonation,
  donations,
  donationCampaigns,
  donationCampaignCategories,
  members,
  expenseCategories
} from "@/drizzle/schema";
import {BaseRepository} from "@/repositories/baseRepository";
import {getTotalCount, SearchCriteriaBuilder, SortOptions} from "@/lib/searchCriteriaBuilder";
import {db} from "@/drizzle/db";
import {and, between, eq, sql, inArray} from "drizzle-orm";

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
    filters:Record<string, any> = {},
    filterConfig: Record<string, { field: any; type: 'search' | 'exact' }> = {},
    sortOptions?: SortOptions
  ) {
    const hasChurchIdFilter = filters.churchId !== undefined && filters.churchId !== null && filters.churchId !== '';
    delete filterConfig.churchId

    const sortConfig = {
      createdAt: donations.createdAt,
      updatedAt: donations.updatedAt
    };

    const defaultSort = {field: donations.createdAt, direction: 'desc' as const};

    const criteria = SearchCriteriaBuilder.create(
      {page, perPage},
      filters,
      filterConfig,
      sortOptions,
      sortConfig,
      defaultSort
    );

    // Build the query
    let query = db.select({
      id: this.table.id,
      donor: this.table.donor,
      amount: this.table.amount,
      date: this.table.date,
      campaignId: this.table.campaignId,
      memberId: this.table.memberId,
      campaign: {
        id: donationCampaigns.id,
        name: donationCampaigns.name,
      },
      category: {
        id: donationCampaignCategories.id,
        name: donationCampaignCategories.name,
        color: donationCampaignCategories.color,
      },
      member: {
        id: members.id,
        firstName: members.firstName,
        lastName: members.lastName,
        color: members.color,
        email: members.email,
      },
      createdAt: this.table.createdAt,
      updatedAt: this.table.updatedAt
    })
      .from(this.table)
      .leftJoin(donationCampaigns, eq(this.table.campaignId, donationCampaigns.id))
      .leftJoin(donationCampaignCategories, eq(donationCampaigns.categoryId, donationCampaignCategories.id))
      .leftJoin(members, eq(this.table.memberId, members.id));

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
      .leftJoin(donationCampaigns, eq(this.table.campaignId, donationCampaigns.id))
      .leftJoin(donationCampaignCategories, eq(donationCampaigns.categoryId, donationCampaignCategories.id))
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

  /**
   * Get income statistics for the current month
   */
  /**
   * Get income statistics for the current month
   */
  async sumAmountBetween(start: Date, end: Date, churchId: number|null = null, churchIds: number[] | undefined = []) {
    const conditions = [
      between(this.table.date, start, end)
    ]
    if (churchId) {
      conditions.push(eq(donationCampaignCategories.churchId, churchId))
    }

    if (churchIds) {
      conditions.push(inArray(donationCampaignCategories.churchId, churchIds))
    }

    const result = await db.select({
      totalAmount: sql<number>`SUM(
        ${this.table.amount}
      )`,
      totalCount: sql<number>`COUNT(
      ${this.table.id}
      )`
    })
      .from(this.table)
      .leftJoin(donationCampaigns, eq(this.table.campaignId, donationCampaigns.id))
      .leftJoin(donationCampaignCategories, eq(donationCampaigns.categoryId, donationCampaignCategories.id))
      .where(and(...conditions));

    return result[0] as {
      totalAmount: number;
      totalCount: number;
    };
  }
}

export const DonationRepository = new DonationRepositoryClass();

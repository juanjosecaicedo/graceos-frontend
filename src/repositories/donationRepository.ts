import {NewDonation, donations, donationCampaigns, donationCampaignCategories, members} from "@/drizzle/schema";
import {BaseRepository} from "@/lib/baseRepository";
import {getTotalCount, SearchCriteriaBuilder, SortOptions} from "@/lib/searchCriteriaBuilder";
import {db} from "@/drizzle/db";
import {between, eq, sql} from "drizzle-orm";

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
      search: {field: donations.note, type: 'search' as const},
      type: {field: donations.note, type: 'exact' as const}
    };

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

  /**
   * Get income statistics for the current month
   */
  /**
   * Get income statistics for the current month
   */
  async sumAmountBetween(start: Date, end: Date) {
    const result = await db.select({
      totalAmount: sql<number>`SUM(
        ${this.table.amount}
      )`,
      totalCount: sql<number>`COUNT(
      ${this.table.id}
      )`
    })
      .from(this.table)
      .where(between(this.table.date, start, end));


    return result[0] as {
      totalAmount: number;
      totalCount: number;
    };
  }
}

export const DonationRepository = new DonationRepositoryClass();

import { NewDonation, donations, donationCampaignCategories, donationCampaigns } from "@/drizzle/schema";
import { DonationRepository } from "@/repositories/donationRepository";
import { BaseService } from "@/services/baseService";
import { endOfMonth, startOfMonth, startOfWeek, startOfYear, subMonths } from "date-fns";

class DonationServiceClass extends BaseService<typeof DonationRepository, NewDonation, any> {
  constructor() {
    super(DonationRepository);
  }

  /**
   * Define filter configuration for the service
   */
  protected getFilterConfig() {
    return {
      search: { field: donations.note, type: 'search' as const },
      churchId: { field: donationCampaignCategories.churchId, type: 'exact' as const },
      churchIds: { field: donationCampaigns.churchId, type: 'in' as const }
    };
  }

  /**
   * Define sort configuration for dynamic sorting
   */
  protected getSortConfig() {
    return {
      createdAt: donations.createdAt,
      updatedAt: donations.updatedAt
    };
  }

  /**
   * Define default sort configuration
   */
  protected getDefaultSort() {
    return { field: donations.createdAt, direction: 'desc' as const };
  }

  /**
   * Pre-process data before creating
   */
  protected async beforeCreate(data: NewDonation): Promise<NewDonation> {
    // Add any pre-processing logic here
    return data;
  }

  /**
   * Pre-process data before updating
   */
  protected async beforeUpdate(id: number, data: Partial<NewDonation>): Promise<Partial<NewDonation>> {
    // Add any pre-processing logic here
    return data;
  }

  async getStatistics(churchIds?: number[] | undefined) {
    const now = new Date();

    const weekStart = startOfWeek(now, { weekStartsOn: 1 }); // lunes
    const monthStart = startOfMonth(now);
    const yearStart = startOfYear(now);

    const lastMonthStart = startOfMonth(subMonths(now, 1));
    const lastMonthEnd = endOfMonth(subMonths(now, 1));

    const [
      totalWeek,
      totalMonth,
      totalYear,
      totalLastMonth
    ] = await Promise.all([
      this.repository.sumAmountBetween(weekStart, now, churchIds),
      this.repository.sumAmountBetween(monthStart, now, churchIds),
      this.repository.sumAmountBetween(yearStart, now, churchIds),
      this.repository.sumAmountBetween(lastMonthStart, lastMonthEnd, churchIds),
    ]);


    return {
      totalWeek: totalWeek.totalAmount || 0,
      totalMonth: totalMonth.totalAmount || 0,
      totalYear: totalYear.totalAmount || 0,
      currentMonth: totalMonth.totalAmount || 0,
      lastMonth: totalLastMonth.totalAmount || 0,
      vsPreviousMonth: totalLastMonth.totalAmount > 0 ? (totalMonth.totalCount - totalLastMonth.totalAmount) / totalLastMonth.totalAmount : 0,
    };
  }

}

export const DonationService = new DonationServiceClass();

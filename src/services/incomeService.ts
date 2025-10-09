import {NewIncome, incomes, incomeCategories} from "@/drizzle/schema";
import {IncomeRepository} from "@/repositories/incomeRepository";
import {BaseService} from "@/services/baseService";
import {endOfMonth, startOfMonth, startOfWeek, startOfYear, subMonths} from "date-fns";

class IncomeServiceClass extends BaseService<typeof IncomeRepository, NewIncome, any> {
  constructor() {
    super(IncomeRepository);
  }

  /**
   * Get income by name
   */
  async getByName(name: string) {
    return await (this.repository as any).findByName(name);
  }

  /**
   * Define filter configuration for the service
   */
  protected getFilterConfig() {
    return {
      search: {field: incomes.name, type: 'search' as const},
      churchId: {field: incomeCategories.churchId, type: 'exact' as const},
      churchIds: {field: incomeCategories.churchId, type: 'in' as const},
    };
  }

  /**
   * Define sort configuration for dynamic sorting
   */
  protected getSortConfig() {
    return {
      name: incomes.name,
      createdAt: incomes.createdAt,
      updatedAt: incomes.updatedAt
    };
  }

  /**
   * Define default sort configuration
   */
  protected getDefaultSort() {
    return {field: incomes.createdAt, direction: 'desc' as const};
  }

  /**
   * Pre-process data before creating
   */
  protected async beforeCreate(data: NewIncome): Promise<NewIncome> {
    // Add any pre-processing logic here
    return data;
  }

  /**
   * Pre-process data before updating
   */
  protected async beforeUpdate(id: number, data: Partial<NewIncome>): Promise<Partial<NewIncome>> {
    // Add any pre-processing logic here
    return data;
  }

  public async getStatistics(churchId: number | null = null, churchIds: number[] | undefined) {
    const now = new Date();

    const weekStart = startOfWeek(now, {weekStartsOn: 1}); // lunes
    const monthStart = startOfMonth(now);
    const yearStart = startOfYear(now);

    const lastMonthStart = startOfMonth(subMonths(now, 1));
    const lastMonthEnd = endOfMonth(subMonths(now, 1));

    const [
      totalWeek,
      totalMonth,
      totalYear,
      totalLastMonth,
      totalIncomesCurrentMonth,
      totalIncomesPreviousMonth
    ] = await Promise.all([
      this.repository.sumAmountBetween(weekStart, now, churchId, churchIds),
      this.repository.sumAmountBetween(monthStart, now, churchId, churchIds),
      this.repository.sumAmountBetween(yearStart, now, churchId, churchIds),
      this.repository.sumAmountBetween(lastMonthStart, lastMonthEnd, churchId, churchIds),
      this.repository.getTotalIncomesCurrentMonth(churchId, churchIds),
      this.repository.getTotalIncomesPreviousMonth(churchId, churchIds),
    ]);

    let growthPercentage = 0;

    if (totalIncomesPreviousMonth === 0) {
      growthPercentage = totalIncomesCurrentMonth > 0 ? 100 : 0;
    } else {
      growthPercentage = ((totalIncomesCurrentMonth - totalIncomesPreviousMonth) / totalIncomesPreviousMonth) * 100;
    }

    return {
      totalWeek: totalWeek.totalAmount || 0,
      totalMonth: totalMonth.totalAmount || 0,
      totalYear: totalYear.totalAmount || 0,
      currentMonth: totalMonth.totalAmount || 0,
      lastMonth: totalLastMonth.totalAmount || 0,
      totalIncomesCurrentMonth,
      totalIncomesPreviousMonth,
      growthPercentage: Math.round(growthPercentage * 10) / 10,
      vsPreviousMonth: totalLastMonth.totalAmount > 0 ? (totalMonth.totalCount - totalLastMonth.totalAmount) / totalLastMonth.totalAmount : 0,
    };
  }

}

export const IncomeService = new IncomeServiceClass();

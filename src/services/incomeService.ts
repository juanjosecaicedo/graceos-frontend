import {NewIncome, incomes} from "@/drizzle/schema";
import {IncomeRepository} from "@/repositories/incomeRepository";
import {BaseService} from "@/lib/baseService";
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
      type: {field: incomes.name, type: 'exact' as const}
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

  async getStatistics() {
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
      totalLastMonth
    ] = await Promise.all([
      this.repository.sumAmountBetween(weekStart, now),
      this.repository.sumAmountBetween(monthStart, now),
      this.repository.sumAmountBetween(yearStart, now),
      this.repository.sumAmountBetween(lastMonthStart, lastMonthEnd),
    ]);

    console.log(lastMonthStart, lastMonthEnd)

    return {
      totalWeek: totalWeek.totalAmount,
      totalMonth: totalMonth.totalAmount,
      totalYear: totalYear.totalAmount,
      currentMonth: totalMonth.totalAmount,
      lastMonth: totalLastMonth.totalAmount,
      vsPreviousMonth: totalLastMonth.totalAmount > 0 ? (totalMonth.totalCount - totalLastMonth.totalAmount) / totalLastMonth.totalAmount : null,
    };
  }

}

export const IncomeService = new IncomeServiceClass();

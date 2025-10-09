import {NewExpense, expenses} from "@/drizzle/schema";
import { ExpenseRepository } from "@/repositories/expenseRepository";
import { BaseService } from "@/services/baseService";
import {endOfMonth, startOfMonth, startOfWeek, startOfYear, subMonths} from "date-fns";

class ExpenseServiceClass extends BaseService<typeof ExpenseRepository, NewExpense, any> {
  constructor() {
    super(ExpenseRepository);
  }

  /**
   * Get expense by name
   */
  async getByName(name: string) {
    return await (this.repository as any).findByName(name);
  }

  /**
   * Define filter configuration for the service
   */
  protected getFilterConfig() {
    return {
      search: { field: expenses.name, type: 'search' as const },
      type: { field: expenses.name, type: 'exact' as const },
      churchId: {field: expenses.churchId, type: 'exact' as const},
      churchIds: {field: expenses.churchId, type: 'in' as const},
    };
  }

  /**
   * Define sort configuration for dynamic sorting
   */
  protected getSortConfig() {
    return {
      name: expenses.name,
      createdAt: expenses.createdAt,
      updatedAt: expenses.updatedAt
    };
  }

  /**
   * Define default sort configuration
   */
  protected getDefaultSort() {
    return { field: expenses.createdAt, direction: 'desc' as const };
  }

  /**
   * Pre-process data before creating
   */
  protected async beforeCreate(data: NewExpense): Promise<NewExpense> {
    // Add any pre-processing logic here
    return data;
  }

  /**
   * Pre-process data before updating
   */
  protected async beforeUpdate(id: number, data: Partial<NewExpense>): Promise<Partial<NewExpense>> {
    // Add any pre-processing logic here
    return data;
  }

  async getStatistics(churchId: number | null = null, churchIds: number[] | undefined) {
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
      this.repository.sumAmountBetween(weekStart, now,  churchId),
      this.repository.sumAmountBetween(monthStart, now, churchId),
      this.repository.sumAmountBetween(yearStart, now, churchId),
      this.repository.sumAmountBetween(lastMonthStart, lastMonthEnd, churchId),
    ]);


    return {
      totalWeek: totalWeek.totalAmount || 0,
      totalMonth: totalMonth.totalAmount || 0,
      totalYear: totalYear.totalAmount || 0,
      currentMonth: totalMonth.totalAmount || 0,
      lastMonth: totalLastMonth.totalAmount || 0,
      vsPreviousMonth:  totalLastMonth.totalAmount > 0 ?  (totalMonth.totalCount - totalLastMonth.totalAmount) / totalLastMonth.totalAmount : 0,
    };
  }
}

export const ExpenseService = new ExpenseServiceClass();

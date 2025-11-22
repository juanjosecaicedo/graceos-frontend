// lib/services/expense-stats.service.ts
import { db } from "@/drizzle/db";
import { expenses, expenseCategories } from "@/modules/expenses/db-schema/expenses";
import { eq, and, gte, lte, sql, desc, inArray } from "drizzle-orm";

/**
 * Service to calculate expense statistics
 */
export class ExpenseStatsService {

  /**
   * Get total expenses with optional filters
   */
  static async getTotalExpenses(churchIds?: number[], filters?: {
    startDate?: Date;
    endDate?: Date;
    categoryId?: number;
  }) {
    const conditions = [];

    if (churchIds) {
      conditions.push(inArray(expenses.churchId, churchIds));
    }
    if (filters?.startDate) {
      conditions.push(gte(expenses.date, filters.startDate));
    }
    if (filters?.endDate) {
      conditions.push(lte(expenses.date, filters.endDate));
    }
    if (filters?.categoryId) {
      conditions.push(eq(expenses.categoryId, filters.categoryId));
    }

    const result = await db
      .select({
        total: sql<number>`COALESCE(SUM(${expenses.amount}), 0)`,
        count: sql<number>`COUNT(*)`,
      })
      .from(expenses)
      .where(and(...conditions));

    return result[0];
  }

  /**
   * Get total expenses for the current month
   */
  static async getCurrentMonthStats(churchIds?: number[]) {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    return await this.getTotalExpenses(churchIds, {
      startDate: startOfMonth,
      endDate: endOfMonth,
    });
  }

  /**
   * Get monthly comparison (current vs previous month)
   */
  static async getMonthlyComparison(churchIds?: number[]) {
    const now = new Date();

    // Current month
    const currentMonth = await this.getTotalExpenses(churchIds, {
      startDate: new Date(now.getFullYear(), now.getMonth(), 1),
      endDate: new Date(now.getFullYear(), now.getMonth() + 1, 0),
    });

    // Previous month
    const previousMonth = await this.getTotalExpenses(churchIds, {
      startDate: new Date(now.getFullYear(), now.getMonth() - 1, 1),
      endDate: new Date(now.getFullYear(), now.getMonth(), 0),
    });

    const difference = Number(currentMonth.total) - Number(previousMonth.total);
    const percentageChange = previousMonth.total > 0
      ? (difference / Number(previousMonth.total)) * 100
      : 0;

    return {
      currentMonth: Number(currentMonth.total),
      previousMonth: Number(previousMonth.total),
      difference,
      percentageChange: Math.round(percentageChange * 100) / 100,
      trend: difference >= 0 ? 'up' : 'down',
    };
  }

  /**
   * Get expenses by category with percentages
   */
  static async getExpensesByCategory(churchIds?: number[], filters?: {
    startDate?: Date;
    endDate?: Date;
  }) {
    const conditions = [];

    if (churchIds) {
      conditions.push(inArray(expenses.churchId, churchIds));
    }
    if (filters?.startDate) {
      conditions.push(gte(expenses.date, filters.startDate));
    }
    if (filters?.endDate) {
      conditions.push(lte(expenses.date, filters.endDate));
    }

    const results = await db
      .select({
        categoryId: expenses.categoryId,
        categoryName: expenseCategories.name,
        categoryColor: expenseCategories.color,
        total: sql<number>`SUM(${expenses.amount})`,
        count: sql<number>`COUNT(*)`,
        avgAmount: sql<number>`AVG(${expenses.amount})`,
      })
      .from(expenses)
      .leftJoin(expenseCategories, eq(expenses.categoryId, expenseCategories.id))
      .where(and(...conditions))
      .groupBy(expenses.categoryId, expenseCategories.name, expenseCategories.color)
      .orderBy(desc(sql`SUM(${expenses.amount})`));

    // Calculate percentages
    const grandTotal = results.reduce((sum, r) => sum + Number(r.total), 0);

    return results.map(r => ({
      ...r,
      total: Number(r.total),
      avgAmount: Number(r.avgAmount),
      percentage: grandTotal > 0 ? (Number(r.total) / grandTotal) * 100 : 0,
    }));
  }

  /**
   * Get top expenses
   */
  static async getTopExpenses(churchIds?: number[], limit: number = 10, filters?: {
    startDate?: Date;
    endDate?: Date;
  }) {
    const conditions = [];

    if (churchIds) {
      conditions.push(inArray(expenses.churchId, churchIds));
    }
    if (filters?.startDate) {
      conditions.push(gte(expenses.date, filters.startDate));
    }
    if (filters?.endDate) {
      conditions.push(lte(expenses.date, filters.endDate));
    }

    const results = await db
      .select({
        id: expenses.id,
        name: expenses.name,
        amount: expenses.amount,
        date: expenses.date,
        categoryName: expenseCategories.name,
        categoryColor: expenseCategories.color,
      })
      .from(expenses)
      .leftJoin(expenseCategories, eq(expenses.categoryId, expenseCategories.id))
      .where(and(...conditions))
      .orderBy(desc(expenses.amount))
      .limit(limit);

    return results;
  }

  /**
   * Get monthly trend (last N months) - Processed in JavaScript
   */
  static async getMonthlyTrend(churchIds?: number[], months: number = 12) {
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - months);

    const conditions = [gte(expenses.date, startDate)];

    if (churchIds && churchIds.length > 0) {
      conditions.push(inArray(expenses.churchId, churchIds));
    }

    const data = await db
      .select({
        date: expenses.date,
        amount: expenses.amount,
      })
      .from(expenses)
      .where(and(...conditions))
      .orderBy(expenses.date);

    // Process in JavaScript
    const monthlyData: Record<string, { total: number; count: number; amounts: number[] }> = {};

    data.forEach(record => {
      const date = new Date(record.date);
      const year = date.getFullYear();
      const month = date.getMonth() + 1;
      const monthKey = `${year}-${String(month).padStart(2, '0')}`;

      if (!monthlyData[monthKey]) {
        monthlyData[monthKey] = { total: 0, count: 0, amounts: [] };
      }

      const amount = Number(record.amount);
      monthlyData[monthKey].total += amount;
      monthlyData[monthKey].count += 1;
      monthlyData[monthKey].amounts.push(amount);
    });

    // Format results
    return Object.entries(monthlyData)
      .map(([monthName, data]) => {
        const [year, month] = monthName.split('-').map(Number);
        return {
          year,
          month,
          monthName,
          total: data.total,
          count: data.count,
          avgAmount: data.count > 0 ? data.total / data.count : 0,
        };
      })
      .sort((a, b) => {
        if (a.year !== b.year) return a.year - b.year;
        return a.month - b.month;
      });
  }

  /**
   * Get year-to-date statistics with comparison to previous year
   */
  static async getYearToDateStats(churchIds?: number[]) {
    const now = new Date();
    const startOfYear = new Date(now.getFullYear(), 0, 1);

    const [currentYTD, previousYTD] = await Promise.all([
      this.getTotalExpenses(churchIds, {
        startDate: startOfYear,
        endDate: now,
      }),
      this.getTotalExpenses(churchIds, {
        startDate: new Date(now.getFullYear() - 1, 0, 1),
        endDate: new Date(now.getFullYear() - 1, now.getMonth(), now.getDate()),
      }),
    ]);

    const difference = Number(currentYTD.total) - Number(previousYTD.total);
    const percentageChange = previousYTD.total > 0
      ? (difference / Number(previousYTD.total)) * 100
      : 0;

    return {
      currentYear: Number(currentYTD.total),
      currentYearCount: currentYTD.count,
      previousYear: Number(previousYTD.total),
      previousYearCount: previousYTD.count,
      difference,
      percentageChange: Math.round(percentageChange * 100) / 100,
      trend: difference >= 0 ? 'up' : 'down',
    };
  }

  /**
   * Get quarterly statistics for a specific year - Processed in JavaScript
   */
  static async getQuarterlyStats(churchIds?: number[], year?: number) {
    const targetYear = year || new Date().getFullYear();
    const startOfYear = new Date(targetYear, 0, 1);
    const endOfYear = new Date(targetYear, 11, 31);

    const conditions = [
      gte(expenses.date, startOfYear),
      lte(expenses.date, endOfYear),
    ];

    if (churchIds && churchIds.length > 0) {
      conditions.push(inArray(expenses.churchId, churchIds));
    }

    // Get all data for the year
    const yearData = await db
      .select({
        date: expenses.date,
        amount: expenses.amount,
      })
      .from(expenses)
      .where(and(...conditions));

    // Process data in JavaScript
    const quarterlyData: Record<number, { total: number; count: number; amounts: number[] }> = {
      1: { total: 0, count: 0, amounts: [] },
      2: { total: 0, count: 0, amounts: [] },
      3: { total: 0, count: 0, amounts: [] },
      4: { total: 0, count: 0, amounts: [] },
    };

    yearData.forEach(record => {
      const date = new Date(record.date);
      const month = date.getMonth(); // 0-11
      const quarter = Math.floor(month / 3) + 1; // 1-4
      const amount = Number(record.amount);

      quarterlyData[quarter].total += amount;
      quarterlyData[quarter].count += 1;
      quarterlyData[quarter].amounts.push(amount);
    });

    // Format results
    return Object.entries(quarterlyData).map(([quarter, data]) => ({
      quarter: Number(quarter),
      quarterName: `Q${quarter} ${targetYear}`,
      total: data.total,
      count: data.count,
      avgAmount: data.count > 0 ? data.total / data.count : 0,
    }));
  }

  /**
   * Get daily expense pattern (which days of the week have more expenses) - Processed in JavaScript
   */
  static async getDailyPattern(churchIds?: number[], filters?: {
    startDate?: Date;
    endDate?: Date;
  }) {
    const conditions = [];

    if (churchIds && churchIds.length > 0) {
      conditions.push(inArray(expenses.churchId, churchIds));
    }
    if (filters?.startDate) {
      conditions.push(gte(expenses.date, filters.startDate));
    }
    if (filters?.endDate) {
      conditions.push(lte(expenses.date, filters.endDate));
    }

    const data = await db
      .select({
        date: expenses.date,
        amount: expenses.amount,
      })
      .from(expenses)
      .where(and(...conditions));

    // Process in JavaScript
    const dayNames = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
    const dailyData: Record<number, { total: number; count: number; amounts: number[] }> = {
      0: { total: 0, count: 0, amounts: [] },
      1: { total: 0, count: 0, amounts: [] },
      2: { total: 0, count: 0, amounts: [] },
      3: { total: 0, count: 0, amounts: [] },
      4: { total: 0, count: 0, amounts: [] },
      5: { total: 0, count: 0, amounts: [] },
      6: { total: 0, count: 0, amounts: [] },
    };

    data.forEach(record => {
      const date = new Date(record.date);
      const dayOfWeek = date.getDay(); // 0-6 (Sunday-Saturday)
      const amount = Number(record.amount);

      dailyData[dayOfWeek].total += amount;
      dailyData[dayOfWeek].count += 1;
      dailyData[dayOfWeek].amounts.push(amount);
    });

    // Format results
    return Object.entries(dailyData).map(([day, data]) => ({
      dayOfWeek: Number(day) + 1, // MySQL DAYOFWEEK returns 1-7
      dayName: dayNames[Number(day)],
      total: data.total,
      count: data.count,
      avgAmount: data.count > 0 ? data.total / data.count : 0,
    }));
  }

  /**
   * Get expense projection for current month based on current trend
   */
  static async getMonthProjection(churchIds?: number[]) {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    const daysPassed = now.getDate();

    const currentMonthData = await this.getTotalExpenses(churchIds, {
      startDate: startOfMonth,
      endDate: now,
    });

    // Calculate daily average
    const dailyAverage = Number(currentMonthData.total) / daysPassed;

    // Project for remaining days
    const remainingDays = daysInMonth - daysPassed;
    const projectedTotal = Number(currentMonthData.total) + (dailyAverage * remainingDays);

    // Compare with previous month same period
    const previousMonthSamePeriod = await this.getTotalExpenses(churchIds, {
      startDate: new Date(now.getFullYear(), now.getMonth() - 1, 1),
      endDate: new Date(now.getFullYear(), now.getMonth() - 1, daysPassed),
    });

    const difference = Number(currentMonthData.total) - Number(previousMonthSamePeriod.total);
    const percentageChange = previousMonthSamePeriod.total > 0
      ? (difference / Number(previousMonthSamePeriod.total)) * 100
      : 0;

    return {
      currentAmount: Number(currentMonthData.total),
      projectedTotal,
      dailyAverage,
      daysInMonth,
      daysPassed,
      remainingDays,
      completionPercentage: (daysPassed / daysInMonth) * 100,
      comparisonWithPrevious: {
        amount: previousMonthSamePeriod.total,
        difference,
        percentageChange: Math.round(percentageChange * 100) / 100,
        trend: difference >= 0 ? 'up' : 'down',
      },
    };
  }

  /**
   * Get weekly statistics for the current month - Processed in JavaScript
   */
  static async getWeeklyStats(churchIds?: number[]) {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    const conditions = [
      gte(expenses.date, startOfMonth),
      lte(expenses.date, endOfMonth),
    ];

    if (churchIds && churchIds.length > 0) {
      conditions.push(inArray(expenses.churchId, churchIds));
    }

    const data = await db
      .select({
        date: expenses.date,
        amount: expenses.amount,
      })
      .from(expenses)
      .where(and(...conditions))
      .orderBy(expenses.date);

    // Process in JavaScript - group by week
    const weeklyData: Record<string, { total: number; count: number; amounts: number[] }> = {};

    data.forEach(record => {
      const date = new Date(record.date);
      // Get Monday of that week
      const dayOfWeek = date.getDay();
      const diff = date.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
      const monday = new Date(date.getFullYear(), date.getMonth(), diff);
      const weekKey = monday.toISOString().split('T')[0];

      if (!weeklyData[weekKey]) {
        weeklyData[weekKey] = { total: 0, count: 0, amounts: [] };
      }

      const amount = Number(record.amount);
      weeklyData[weekKey].total += amount;
      weeklyData[weekKey].count += 1;
      weeklyData[weekKey].amounts.push(amount);
    });

    // Format results
    return Object.entries(weeklyData)
      .map(([weekStart, data], index) => ({
        week: index + 1,
        weekStart,
        total: data.total,
        count: data.count,
        avgAmount: data.count > 0 ? data.total / data.count : 0,
      }))
      .sort((a, b) => a.weekStart.localeCompare(b.weekStart));
  }

  /**
   * Get basic dashboard stats
   */
  static async getDashboardStats(churchIds?: number[]) {
    const [
      totalAllTime,
      currentMonth,
      monthlyComparison,
      categoriesStats,
      topExpenses,
      monthlyTrend,
    ] = await Promise.all([
      this.getTotalExpenses(churchIds),
      this.getCurrentMonthStats(churchIds),
      this.getMonthlyComparison(churchIds),
      this.getExpensesByCategory(churchIds, {
        startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
      }),
      this.getTopExpenses(churchIds, 5),
      this.getMonthlyTrend(churchIds, 6),
    ]);

    return {
      totalAllTime: Number(totalAllTime.total),
      currentMonth: {
        total: Number(currentMonth.total),
        count: currentMonth.count,
        comparison: monthlyComparison,
      },
      categories: categoriesStats,
      topExpenses,
      trend: monthlyTrend,
    };
  }

  /**
   * Get comprehensive dashboard with all metrics
   */
  static async getCompleteDashboard(churchIds?: number[]) {
    const [
      basicStats,
      yearToDate,
      quarterlyStats,
      dailyPattern,
      projection,
      weeklyStats,
    ] = await Promise.all([
      this.getDashboardStats(churchIds),
      this.getYearToDateStats(churchIds),
      this.getQuarterlyStats(churchIds),
      this.getDailyPattern(churchIds, {
        startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
      }),
      this.getMonthProjection(churchIds),
      this.getWeeklyStats(churchIds),
    ]);

    return {
      ...basicStats,
      yearToDate,
      quarterly: quarterlyStats,
      weeklyPattern: dailyPattern,
      projection,
      weekly: weeklyStats,
    };
  }
}
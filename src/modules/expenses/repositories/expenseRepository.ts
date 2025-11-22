import {NewExpense, expenses, expenseCategories} from "@/drizzle/schema";
import { BaseRepository } from "@/repositories/baseRepository";
import {SearchCriteriaBuilder, SortOptions} from "@/lib/searchCriteriaBuilder";
import {db} from "@/drizzle/db";
import {and, between, eq, inArray, sql} from "drizzle-orm";

class ExpenseRepositoryClass extends BaseRepository<typeof expenses, NewExpense, any> {
  constructor() {
    super(expenses, expenses.id);
  }

  /**
   * Find expense by name
   */
  async findByName(name: string) {
    return super.findBy(expenses.name, name, 1);
  }

  /**
   * Get all expenses with specific filter configuration and dynamic sorting
   */
  async getAll(
    page = 1, 
    perPage = 10, 
    filters: Record<string, any> = {},
    filterConfig: Record<string, { field: any; type: 'search' | 'exact' }> = {},
    sortOptions?: SortOptions
  ) {

    const hasChurchIdFilter = filters.churchId !== undefined && filters.churchId !== null && filters.churchId !== '';
    delete filterConfig.churchId

    const sortConfig = {
      name: expenses.name,
      createdAt: expenses.createdAt,
      updatedAt: expenses.updatedAt
    };

    const defaultSort = { field: expenses.createdAt, direction: 'desc' as const };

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
      name: this.table.name,
      amount: this.table.amount,
      date: this.table.date,
      categoryId: this.table.categoryId,
      category: {
        id: expenseCategories.id,
        name: expenseCategories.name,
        color: expenseCategories.color,
      },
      createdAt: this.table.createdAt,
      updatedAt: this.table.updatedAt
    })
      .from(this.table)
      .leftJoin(expenseCategories, eq(this.table.categoryId, expenseCategories.id))

    const whereConditions = [];

    if (criteria.where) {
      query = query.where(criteria.where) as any;
    }

    if (criteria.where) {
      whereConditions.push(criteria.where);
    }

    if (hasChurchIdFilter) {
      whereConditions.push(eq(expenseCategories.churchId, filters.churchId));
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
      .innerJoin(expenseCategories, eq(this.table.categoryId, expenseCategories.id));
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
  async sumAmountBetween(start: Date, end: Date, churchIds: number[]|null = null) {
    const conditions = [
      between(this.table.date, start, end)
    ]

    if (churchIds) {
      conditions.push(inArray(expenseCategories.churchId, churchIds))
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
      .innerJoin(expenseCategories, eq(this.table.categoryId, expenseCategories.id))
      .where(and(...conditions));


    return result[0] as {
      totalAmount: number;
      totalCount: number;
    };
  }
}

export const ExpenseRepository = new ExpenseRepositoryClass();

import {NewIncome, incomes, incomeCategories, members, churches} from "@/drizzle/schema";
import {BaseRepository} from "@/repositories/baseRepository";
import {getTotalCount, SearchCriteriaBuilder, SortOptions} from "@/lib/searchCriteriaBuilder";
import {db} from "@/drizzle/db";
import {and, between, eq, inArray, sql} from "drizzle-orm";
import {MySqlColumn} from "drizzle-orm/mysql-core";
import {PgColumn} from "drizzle-orm/pg-core";

class IncomeRepositoryClass extends BaseRepository<typeof incomes, NewIncome, any> {
  constructor() {
    super(incomes, incomes.id);
  }

  /**
   * Find income by name
   */
  async findByName(name: string) {
    return super.findBy(incomes.donor, name, 1);
  }

  /**
   * Get all incomes with specific filter configuration and dynamic sorting
   */
  async getAll(
    page = 1,
    perPage = 10,
    filters: Record<string, any> = {},
    filterConfig: Record<string, { field: MySqlColumn | PgColumn; type: 'search' | 'exact' | 'in' }>,
    sortOptions?: SortOptions
  ) {

    const sortConfig = {
      name: incomes.donor,
      createdAt: incomes.createdAt,
      updatedAt: incomes.updatedAt
    };

    const defaultSort = {field: incomes.createdAt, direction: 'desc' as const};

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
      donor: this.table.donor,
      amount: this.table.amount,
      date: this.table.date,
      categoryId: this.table.categoryId,
      memberId: this.table.memberId,
      category: {
        id: incomeCategories.id,
        name: incomeCategories.name,
        color: incomeCategories.color,
      },
      member: {
        id: members.id,
        firstName: members.firstName,
        lastName: members.lastName,
        color: members.color,
        email: members.email,
      },
      churchId: this.table.churchId,
      church: {
        id: churches.id,
        name: churches.name,
        color: churches.color,
      },
      createdAt: this.table.createdAt,
      updatedAt: this.table.updatedAt
    })
      .from(this.table)
      .leftJoin(incomeCategories, eq(this.table.categoryId, incomeCategories.id))
      .leftJoin(members, eq(this.table.memberId, members.id))
      .leftJoin(churches, eq(this.table.churchId, churches.id));

    if (criteria.where) {
      query = query.where(criteria.where) as any;
    }

    /*
    const whereConditions = [];
    if (criteria.where) {
      whereConditions.push(criteria.where);
    }

    if (hasChurchIdFilter) {
      whereConditions.push(eq(incomeCategories.churchId, filters.churchId));
    }

    if (whereConditions.length > 0) {
      query = query.where(and(...whereConditions)) as any;
    }*/

    // Add ordering from criteria
    if (criteria.orderBy && criteria.orderBy.length > 0) {
      query = query.orderBy(...criteria.orderBy) as any;
    }

    // Apply pagination
    const finalQuery = query.limit(criteria.limit).offset(criteria.offset);
    const data = await finalQuery;

    // Get total count
    let totalQuery = this.db.select({count: sql<number>`count(*)`})
      .from(incomes)
/*      .innerJoin(incomeCategories, eq(incomes.categoryId, incomeCategories.id));
    if (whereConditions.length > 0) {
      totalQuery = totalQuery.where(and(...whereConditions)) as any;
    }*/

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
  async sumAmountBetween(start: Date, end: Date, churchId: number | null = null, churchIds: number[] | undefined = []) {
    const conditions = [
      between(this.table.date, start, end)
    ]
    if (churchId) {
      conditions.push(eq(incomes.churchId, churchId))
    }
    if (churchIds) {
      conditions.push(inArray(incomes.churchId, churchIds))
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
      .where(and(...conditions));

    return result[0] as {
      totalAmount: number;
      totalCount: number;
    };
  }

  async getTotalIncomesCurrentMonth(churchId: number | null = null, churchIds: number[] | undefined = []) {

    const conditions = [
      sql`MONTH(${incomes.createdAt}) = MONTH(CURDATE()) AND YEAR(${incomes.createdAt}) = YEAR(CURDATE())`
    ]

    if (churchId) {
      conditions.push(eq(incomeCategories.churchId, churchId))
    }

    if (churchIds) {
      conditions.push(inArray(incomes.churchId, churchIds))
    }

    const result = await db.select({
      sum: sql<number>`SUM(
      ${this.table.amount}
      )`.as('sum')
    })
      .from(this.table)
      .innerJoin(incomeCategories, eq(this.table.categoryId, incomeCategories.id))
      .where(and(...conditions));

    return Number(result[0].sum);
  }

  async getTotalIncomesPreviousMonth(churchId: number | null = null, churchIds: number[] | undefined = []) {
    const conditions = [
      sql`MONTH(${incomes.createdAt}) = MONTH(DATE_SUB(CURDATE(), INTERVAL 1 MONTH)) AND YEAR(${incomes.createdAt}) = YEAR(DATE_SUB(CURDATE(), INTERVAL 1 MONTH))`
    ]

    if (churchId) {
      conditions.push(eq(incomeCategories.churchId, churchId))
    }

    if (churchIds) {
      conditions.push(inArray(incomes.churchId, churchIds))
    }

    const result = await db.select({
      sum: sql<number>`SUM(
      ${this.table.amount}
      )`.as('sum')
    })
      .from(this.table)
      .innerJoin(incomeCategories, eq(this.table.categoryId, incomeCategories.id))
      .where(
        and(...conditions)
      );

    return Number(result[0].sum);
  }


}

export const IncomeRepository = new IncomeRepositoryClass();

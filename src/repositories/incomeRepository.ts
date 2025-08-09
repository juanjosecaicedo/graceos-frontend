import {NewIncome, incomes, incomeCategories, members} from "@/drizzle/schema";
import {BaseRepository} from "@/lib/baseRepository";
import {getTotalCount, SearchCriteriaBuilder, SortOptions} from "@/lib/searchCriteriaBuilder";
import {db} from "@/drizzle/db";
import {between, eq, sql} from "drizzle-orm";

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
    filters: { search?: string, type?: string } = {},
    sortOptions?: SortOptions
  ) {
    const filterConfig = {
      search: {field: incomes.donor, type: 'search' as const},
      type: {field: incomes.donor, type: 'exact' as const}
    };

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
      createdAt: this.table.createdAt,
      updatedAt: this.table.updatedAt
    })
      .from(this.table)
      .leftJoin(incomeCategories, eq(this.table.categoryId, incomeCategories.id))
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

  async getTotalIncomesCurrentMonth(){
    const result = await db.select({
      sum: sql<number>`SUM(${this.table.amount})`.as('sum')
    })
      .from(this.table)
      .where(
        sql`MONTH(${incomes.createdAt}) = MONTH(CURDATE()) AND YEAR(${incomes.createdAt}) = YEAR(CURDATE())`
      );

    return Number(result[0].sum);
  }

  async getTotalIncomesPreviousMonth(){
    const result = await db.select({
      sum: sql<number>`SUM(${this.table.amount})`.as('sum')
    })
      .from(this.table)
      .where(
        sql`MONTH(${incomes.createdAt}) = MONTH(DATE_SUB(CURDATE(), INTERVAL 1 MONTH)) AND YEAR(${incomes.createdAt}) = YEAR(DATE_SUB(CURDATE(), INTERVAL 1 MONTH))`
      );

    return Number(result[0].sum);
  }


}

export const IncomeRepository = new IncomeRepositoryClass();

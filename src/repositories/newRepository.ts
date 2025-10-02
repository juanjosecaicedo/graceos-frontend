import {churches, NewNew, news, users} from "@/drizzle/schema";
import { BaseRepository } from "@/repositories/baseRepository";
import {getTotalCount, SearchCriteriaBuilder, SortOptions} from "@/lib/searchCriteriaBuilder";
import {db} from "@/drizzle/db";
import {eq, sql} from "drizzle-orm";
import {createdAt, updatedAt} from "@/drizzle/schemaHelpers";

class NewRepositoryClass extends BaseRepository<typeof news, NewNew, any> {
  constructor() {
    super(news, news.id);
  }

  /**
   * Find new by name
   */
  async findByName(name: string) {
    return super.findBy(news.title, name, 1);
  }

  /**
   * Get all news with specific filter configuration and dynamic sorting
   */
  async getAll(
    page = 1, 
    perPage = 10, 
    filters: { search?: string, type?: string } = {},
    sortOptions?: SortOptions
  ) {
    const filterConfig = {
      search: { field: news.title, type: 'search' as const },
      category: { field: news.category, type: 'exact' as const }
    };

    const sortConfig = {
      title: news.title,
      createdAt: news.createdAt,
      updatedAt: news.updatedAt
    };

    const defaultSort = { field: news.createdAt, direction: 'desc' as const };

    const criteria = SearchCriteriaBuilder.create(
      {page, perPage},
      filters,
      filterConfig,
      sortOptions,
      sortConfig,
      defaultSort
    );

    let query = db.select({
      id: news.id,
      title: news.title,
      content: news.content,
      category: news.category,
      visibility: news.visibility,
      date: news.date,
      createdBy: news.createdBy,
      createdAt: news.createdAt,
      updatedAt: news.updatedAt,
      author: sql`CONCAT(${users.firstName}, ' ', ${users.lastName})`.as('author'),
      color: users.color,
    }).from(this.table)
      .leftJoin(users, eq(this.table.createdBy, users.id))

    if (criteria.where) {
      query = query.where(criteria.where) as any;
    }

    if (criteria.orderBy && criteria.orderBy.length > 0) {
      query = query.orderBy(...criteria.orderBy) as any;
    }

    const finalQuery = query.limit(criteria.limit).offset(criteria.offset);
    const data = await finalQuery;
    const total = await getTotalCount(db, this.table, criteria.where);

    return {
      data,
      total,
      page,
      perPage
    }
  }
}

export const NewRepository = new NewRepositoryClass();

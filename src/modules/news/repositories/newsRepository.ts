import { news } from "@/modules/news/db-schema/news";
import { users } from "@/drizzle/schema/users";
import { BaseRepository } from "@/repositories/baseRepository";
import { getTotalCount, SearchCriteriaBuilder, SortOptions } from "@/lib/searchCriteriaBuilder";
import { db } from "@/drizzle/db";
import { eq, sql } from "drizzle-orm";
import { News, NewsFilters } from "@/modules/news/types";

export type NewNewsEntry = typeof news.$inferInsert;

class NewsRepositoryClass extends BaseRepository<typeof news, NewNewsEntry, any> {
  constructor() {
    super(news, news.id);
  }

  /**
   * Find news by title
   */
  async findByTitle(title: string) {
    return super.findBy(news.title, title, 1);
  }

  /**
   * Get all news with specific filter configuration and dynamic sorting
   */
  async getAll(
    page = 1,
    perPage = 10,
    filters: NewsFilters = {},
    sortOptions?: SortOptions
  ) {
    const filterConfig = {
      search: { field: news.title, type: 'search' as const },
      category: { field: news.category, type: 'exact' as const },
      churchId: { field: news.churchId, type: 'exact' as const }
    };

    const sortConfig = {
      title: news.title,
      createdAt: news.createdAt,
      updatedAt: news.updatedAt
    };

    const defaultSort = { field: news.createdAt, direction: 'desc' as const };

    const criteria = SearchCriteriaBuilder.create(
      { page, perPage },
      filters,
      filterConfig,
      sortOptions,
      sortConfig,
      defaultSort
    );

    let query = db.select({
      id: news.id,
      churchId: news.churchId,
      title: news.title,
      content: news.content,
      category: news.category,
      visibility: news.visibility,
      date: news.date,
      fileId: news.fileId,
      notificationRecipients: news.notificationRecipients,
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

export const NewsRepository = new NewsRepositoryClass();

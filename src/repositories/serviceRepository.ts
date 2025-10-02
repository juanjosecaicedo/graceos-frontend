import {churches, NewService, services} from "@/drizzle/schema";
import {BaseRepository} from "@/repositories/baseRepository";
import {getTotalCount, SearchCriteriaBuilder, SortOptions} from "@/lib/searchCriteriaBuilder";
import {db} from "@/drizzle/db";
import {eq} from "drizzle-orm";

class ServiceRepositoryClass extends BaseRepository<typeof services, NewService, any> {
  constructor() {
    super(services, services.id);
  }

  /**
   * Find service by name
   */
  async findByName(name: string) {
    return super.findBy(services.name, name, 1);
  }

  /**
   * Get all services with specific filter configuration and dynamic sorting
   */
  async getAll(
    page = 1,
    perPage = 10,
    filters: { search?: string, type?: string } = {},
    sortOptions?: SortOptions
  ) {
    const filterConfig = {
      search: {field: services.name, type: 'search' as const},
      day: {field: services.day, type: 'exact' as const},
      churchId: {field: services.churchId, type: 'exact' as const},
    };

    const sortConfig = {
      name: services.name,
      createdAt: services.createdAt,
      updatedAt: services.updatedAt
    };

    const defaultSort = {field: services.createdAt, direction: 'desc' as const};

    const criteria = SearchCriteriaBuilder.create(
      {page, perPage},
      filters,
      filterConfig,
      sortOptions,
      sortConfig,
      defaultSort
    );

    let query = db.select({
      id: this.table.id,
      name: this.table.name,
      description: this.table.description,
      time: this.table.time,
      day: this.table.day,
      churchId: this.table.churchId,
      church: {
        name: churches.name,
        type: churches.type,
        color: churches.color,
      },
      createdAt: this.table.createdAt,
      updatedAt: this.table.updatedAt,
    })
      .from(this.table)
      .leftJoin(churches, eq(this.table.churchId, churches.id))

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

export const ServiceRepository = new ServiceRepositoryClass();

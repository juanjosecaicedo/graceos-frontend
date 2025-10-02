import { desc } from "drizzle-orm";
import { NewRole, roles } from "@/drizzle/schema";
import { db } from "@/drizzle/db";
import { BaseRepository } from "@/repositories/baseRepository";
import { SearchCriteriaBuilder, getTotalCount, SortOptions } from "@/lib/searchCriteriaBuilder";

class RolesRepositoryClass extends BaseRepository<typeof roles, NewRole, any> {
  constructor() {
    super(roles, roles.id);
  }

  /**
   * Override getAll to include relations and dynamic sorting
   */
  async getAll(
    page = 1, 
    perPage = 10, 
    filters: { search?: string } = {},
    sortOptions?: SortOptions
  ) {
    const filterConfig = {
      search: { field: roles.name, type: 'search' as const }
    };

    const sortConfig = {
      name: roles.name,
      createdAt: roles.createdAt,
      updatedAt: roles.updatedAt
    };

    const defaultSort = { field: roles.createdAt, direction: 'desc' as const };

    const criteria = SearchCriteriaBuilder.create(
      { page, perPage },
      filters,
      filterConfig,
      sortOptions,
      sortConfig,
      defaultSort
    );

    // Get total count with filters
    const total = await getTotalCount(db, roles, criteria.where);

    // Get data with relations using query API
    const data = await db.query.roles.findMany({
      offset: criteria.offset,
      limit: criteria.limit,
      with: {
        permissions: true,
        //users: true
      },
      orderBy: criteria.orderBy || [desc(roles.createdAt)],
      where: criteria.where
    });

    return {
      data,
      total,
      page,
      perPage
    };
  }
}

export const RolesRepository = new RolesRepositoryClass();

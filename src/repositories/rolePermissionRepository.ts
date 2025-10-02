import { desc } from "drizzle-orm";
import { NewRolePermission, rolesPermissions } from "@/drizzle/schema";
import { db } from "@/drizzle/db";
import { BaseRepository } from "@/repositories/baseRepository";
import { SearchCriteriaBuilder, getTotalCount, SortOptions } from "@/lib/searchCriteriaBuilder";

class RolePermissionRepositoryClass extends BaseRepository<typeof rolesPermissions, NewRolePermission, any> {
  constructor() {
    super(rolesPermissions, rolesPermissions.id);
  }

  /**
   * Override getAll to use query API with dynamic sorting
   */
  async getAll(
    page = 1, 
    perPage = 10, 
    filters: { search?: string } = {},
    sortOptions?: SortOptions
  ) {
    const filterConfig = {
      search: { field: rolesPermissions.permission, type: 'search' as const }
    };

    const sortConfig = {
      permission: rolesPermissions.permission,
      createdAt: rolesPermissions.createdAt,
      updatedAt: rolesPermissions.updatedAt
    };

    const defaultSort = { field: rolesPermissions.createdAt, direction: 'desc' as const };

    const criteria = SearchCriteriaBuilder.create(
      { page, perPage },
      filters,
      filterConfig,
      sortOptions,
      sortConfig,
      defaultSort
    );

    // Get total count with filters
    const total = await getTotalCount(db, rolesPermissions, criteria.where);

    // Get data using query API
    const data = await db.query.rolesPermissions.findMany({
      offset: criteria.offset,
      limit: criteria.limit,
      orderBy: criteria.orderBy || [desc(rolesPermissions.createdAt)],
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

export const RolePermissionRepository = new RolePermissionRepositoryClass();

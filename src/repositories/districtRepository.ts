import {NewDistrict, districts, churches, churchDistricts} from "@/drizzle/schema";
import { BaseRepository } from "@/repositories/baseRepository";
import {getTotalCount, SearchCriteriaBuilder, SortOptions} from "@/lib/searchCriteriaBuilder";
import {eq, sql} from "drizzle-orm";
import {db} from "@/drizzle/db";

class DistrictRepositoryClass extends BaseRepository<typeof districts, NewDistrict, any> {
  constructor() {
    super(districts, districts.id);
  }

  /**
   * Get all districts with specific filter configuration and dynamic sorting
   */
  async getAll(
    page = 1, 
    perPage = 10, 
    filters: { search?: string, type?: string } = {},
    filterConfig: Record<string, { field: any; type: 'search' | 'exact'| 'in' }> = {},
    sortOptions?: SortOptions,
    sortConfig?: Record<string, any>,
    defaultSort?: { field: any; direction: 'asc' | 'desc' }
  ) {

    const assignedChurchesSubquery = this.db
      .select({
        districtId: churchDistricts.districtId,
        churches: sql`JSON_ARRAYAGG(
        JSON_OBJECT(
          'id', ${churches.id},
          'name', ${churches.name},
          'type', ${churches.type}
        )
      )`.as('churches')
      })
      .from(churchDistricts)
      .innerJoin(churches, eq(churchDistricts.churchId, churches.id))
      .groupBy(churchDistricts.districtId)
      .as('assigned_churches');

    const criteria = SearchCriteriaBuilder.create(
      {page, perPage},
      filters,
      filterConfig,
      sortOptions,
      sortConfig,
      defaultSort
    );

    let query = this.db.select({
      id: districts.id,
      name: districts.name,
      description: districts.description,
      assignedChurches: sql`${assignedChurchesSubquery.churches}`,
      createdAt: districts.createdAt,
      updatedAt: districts.updatedAt,
    })
      .from(this.table)
      .leftJoin(assignedChurchesSubquery, eq(this.table.id, assignedChurchesSubquery.districtId))

    if (criteria.where) {
      query = query.where(criteria.where) as any;
    }

    // Add ordering from criteria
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

export const DistrictRepository = new DistrictRepositoryClass();

import {NewChurch, churches, members, churchMeta} from "@/drizzle/schema";
import {BaseRepository, MetaConfig} from "@/repositories/baseRepository";
import {getTotalCount, SearchCriteriaBuilder, SortOptions} from "@/lib/searchCriteriaBuilder";
import {db} from "@/drizzle/db";
import {and, count, countDistinct, eq, sql, or} from "drizzle-orm";
import { alias } from "drizzle-orm/mysql-core";


class ChurchRepositoryClass extends BaseRepository<typeof churches, NewChurch, any> {
  constructor() {
    const metaConfig: MetaConfig = {
      table: churchMeta,
      ownerField: churchMeta.churchId,
      nameField: churchMeta.name,
      valueField: churchMeta.value,
      visibleField: churchMeta.visible,
    };
    super(churches, churches.id, metaConfig);
  }

  /**
   * Find church by name
   */
  async findByName(name: string) {
    return super.findBy(churches.name, name, 1);
  }

  /**
   * Get all churches with specific filter configuration and dynamic sorting
   */
  async getAll(
    page = 1,
    perPage = 10,
    filters: { search?: string, type?: string } = {},
    sortOptions?: SortOptions
  ) {
    const filterConfig = {
      search: {field: churches.name, type: 'search' as const},
      type: {field: churches.type, type: 'exact' as const},
      status: {field: churches.status, type: 'exact' as const},
      churchId: {field: churches.id, type: 'exact' as const},
      parentChurchId: {field: churches.parentChurchId, type: 'exact' as const},
    };

    const sortConfig = {
      name: churches.name,
      createdAt: churches.createdAt,
      updatedAt: churches.updatedAt
    };

    const defaultSort = {field: churches.createdAt, direction: 'desc' as const};
    const { churchId: churchIdFilter, ...restFilters } = filters as any;
    const criteria = SearchCriteriaBuilder.create(
      {page, perPage},
      restFilters,
      filterConfig,
      sortOptions,
      sortConfig,
      defaultSort
    );

    const responsibleMember = alias(members, "responsibleMember");
    const assistantMember = alias(members, "assistantMember");
    const parentChurch = alias(churches, 'parentChurch')



    let query = db.select({
      id: churches.id,
      parentChurchId: churches.parentChurchId,
      parentChurch: {
        name: parentChurch.name,
        color: parentChurch.color,
        type: parentChurch.type,
      },
      name: churches.name,
      type: churches.type,
      address: churches.address,
      city: churches.city,
      state: churches.state,
      phone: churches.phone,
      email: churches.email,
      foundationDate: churches.foundationDate,
      status: churches.status,
      responsibleId: churches.responsibleId,
      responsible: sql`CONCAT(${responsibleMember.firstName}, ' ', ${responsibleMember.lastName})`.as("responsible"),
      assistantId: churches.assistantId,
      assistant: sql`CONCAT(${assistantMember.firstName}, ' ', ${assistantMember.lastName})`.as("assistant"),
      notes: churches.notes,
      createdAt: churches.createdAt,
      updatedAt: churches.updatedAt,
    }).from(this.table)
      .leftJoin(responsibleMember, eq(this.table.responsibleId, responsibleMember.id))
      .leftJoin(assistantMember, eq(this.table.assistantId, assistantMember.id))
      .leftJoin(parentChurch, eq(this.table.parentChurchId, parentChurch.id))

    let combinedWhere = criteria.where as any;
    if (churchIdFilter !== undefined && churchIdFilter !== null && churchIdFilter !== '') {
      const scopeCondition = or(eq(churches.id, churchIdFilter), eq(churches.parentChurchId, churchIdFilter));
      combinedWhere = combinedWhere ? and(combinedWhere, scopeCondition) : scopeCondition;
    }

    if (combinedWhere) {
      query = query.where(combinedWhere) as any;
    }

    // Add ordering from criteria
    if (criteria.orderBy && criteria.orderBy.length > 0) {
      query = query.orderBy(...criteria.orderBy) as any;
    }

    // Apply pagination
    const finalQuery = query.limit(criteria.limit).offset(criteria.offset);
    let data = await finalQuery;

    // 🔥 INTEGRACIÓN DE METADATOS
    if (data.length > 0) {

      data = await this.enrichWithMeta(data, {
        includeMeta: true,
        visibleMetaOnly: false,
        metaAsObject: false
      }) as any;
    }

    // Get total count
    const total = await getTotalCount(db, this.table, combinedWhere as any);

    return {
      data,
      total,
      page,
      perPage
    }
  }

  async getTotalChurches() {
    const totalChurches = await db
      .select({ count: count() })
      .from(churches)
      .where(eq(churches.type, "iglesia_hija"));

    return totalChurches[0].count || 0;
  }

  async getActiveChurches(){
    const activeChurches = await db
      .select({ count: count() })
      .from(churches)
      .where(and(
        eq(churches.type, "iglesia_hija"),
        eq(churches.status, "activa")
      ));
    return activeChurches[0].count || 0;
  }

  async getTotalCells(){
    const totalCells = await db
      .select({ count: count() })
      .from(churches)
      .where(eq(churches.type, "celula"));
    return totalCells[0].count || 0;
  }

  async getActiveCells(){
    const activeCells = await db
      .select({ count: count() })
      .from(churches)
      .where(and(
        eq(churches.type, "celula"),
        eq(churches.status, "activa")
      ));
    return activeCells[0].count || 0;
  }

  async getTotalMembers(){
    const totalMembers = await db
      .select({ total: count() })
      .from(churches);

    return totalMembers[0].total || 0;
  }

  async getInDevelopment() {
    const inDevelopment = await db
      .select({ count: count() })
      .from(churches)
      .where(eq(churches.status, "en_desarrollo"));
    return inDevelopment[0].count || 0;
  }

  async getAllResponsibles(
    page = 1,
    perPage = 10,
    filters: { search?: string } = {},
    sortOptions?: SortOptions
  ) {
    const responsibleMember = alias(members, "responsibleMember");

    const filterConfig = {
      search: {field: churches.name, type: 'search' as const},
      type: {field: churches.type, type: 'exact' as const},
      status: {field: churches.status, type: 'exact' as const},
    };

    const sortConfig = {
      name: members.firstName,
      createdAt: churches.createdAt,
      updatedAt: churches.updatedAt
    };

    const defaultSort = {field: members.firstName, direction: 'desc' as const};
    const criteria = SearchCriteriaBuilder.create(
      { page, perPage },
      filters,
      filterConfig,
      sortOptions,
      sortConfig,
      defaultSort
    );

    // Main query
    let query = db
      .select({
        id: members.id,
        firstName: members.firstName,
        lastName: members.lastName,
        fullName: sql`CONCAT(${members.firstName}, ' ', ${members.lastName})`.as("fullName"),
        email: members.email,
        phone: members.phone,
        color: members.color,
        churches: sql`GROUP_CONCAT(${churches.name} SEPARATOR ', ')`.as("churches"),
        age: sql`TIMESTAMPDIFF(YEAR, ${members.birthDate}, CURDATE())`.as("age")

      })
      .from(churches)
      .innerJoin(members, eq(churches.responsibleId, members.id))
      .groupBy(members.id);

    // Apply filter (e.g. search)
    if (criteria.where) {
      query = query.where(criteria.where) as any;
    }

    // Apply ordering
    if (criteria.orderBy?.length) {
      query = query.orderBy(...criteria.orderBy) as any;
    }

    // Apply pagination
    const finalQuery = query.limit(criteria.limit).offset(criteria.offset);
    const data = await finalQuery;

    // Total count of unique responsibles
    const countQuery = await db
      .select({ count: countDistinct(responsibleMember.id) })
      .from(churches)
      .innerJoin(responsibleMember, eq(churches.responsibleId, responsibleMember.id));

    const total = countQuery[0].count || 0;

    return {
      data,
      total,
      page,
      perPage,
    };
  }

  async field(
    page = 1,
    perPage = 10,
    filters: { search?: string, type?: string } = {},
    filterConfig: Record<string, { field: any; type: 'search' | 'exact'| 'in' }> = {},
    sortOptions?: SortOptions,
    sortConfig?: Record<string, any>,
    defaultSort?: { field: any; direction: 'asc' | 'desc' }
  ) {

    const criteria = SearchCriteriaBuilder.create(
      {page, perPage},
      filters,
      filterConfig,
      sortOptions,
      sortConfig,
      defaultSort
    );

    let query = db.select({
      id: churches.id,
      name: churches.name,
      type: churches.type,
      color: churches.color,
    }).from(this.table);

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
}

export const ChurchRepository = new ChurchRepositoryClass();

import {eq, DrizzleError} from 'drizzle-orm';
import {MySqlTable} from 'drizzle-orm/mysql-core';
import {db} from '@/drizzle/db';
import {SearchCriteriaBuilder, getTotalCount, PaginatedResponse, SortOptions} from '@/lib/searchCriteriaBuilder';
import {AnyMySql2Connection, MySql2Database} from "drizzle-orm/mysql2";
import * as schema from "@/drizzle/schema";

export abstract class BaseRepository<TTable extends MySqlTable, TInsert, TSelect> {
  protected table: TTable;
  protected idField: any;
  public db: MySql2Database<typeof schema> & {
    $client: AnyMySql2Connection
  };

  constructor(table: TTable, idField: any) {
    this.table = table;
    this.idField = idField;
    this.db = db;
  }

  /**
   * Generic getAll method with pagination, filtering, and sorting
   */
  async getAll(
    page = 1,
    perPage = 10,
    filters: Record<string, any> = {},
    filterConfig: Record<string, { field: any; type: 'search' | 'exact'| 'in' |'isNull' | 'isNotNull' }> = {},
    sortOptions?: SortOptions,
    sortConfig?: Record<string, any>,
    defaultSort?: { field: any; direction: 'asc' | 'desc' }
  ): Promise<PaginatedResponse<TSelect>> {
    const criteria = SearchCriteriaBuilder.create(
      {page, perPage},
      filters,
      filterConfig,
      sortOptions,
      sortConfig,
      defaultSort
    );

    // Build the query
    let query = db.select().from(this.table);

    if (criteria.where) {
      query = query.where(criteria.where) as any;
    }

    // Add ordering from criteria
    if (criteria.orderBy && criteria.orderBy.length > 0) {
      query = query.orderBy(...criteria.orderBy) as any;
    }

    // Apply pagination
    const finalQuery = query.limit(criteria.limit).offset(criteria.offset);

    const data = await finalQuery as TSelect[];

    // Get total count
    const total = await getTotalCount(db, this.table, criteria.where);

    return {
      data,
      total,
      page,
      perPage
    };
  }

  /**
   * Create a new record
   */
  async create(data: TInsert): Promise<TInsert & { id: number } | DrizzleError> {
    const [insertedId] = await db.insert(this.table).values(data as any).$returningId();

    // @ts-ignore
    if (!insertedId || !insertedId.id) {
      throw new Error(`Error creating record in ${this.table}`);
    }

    // @ts-ignore
    return {...data, id: insertedId.id} as TInsert & { id: number };
  }

  /**
   * Get a record by ID
   */
  async getById(id: number): Promise<TSelect[]> {
    return db.select().from(this.table).where(eq(this.idField, id)).limit(1) as Promise<TSelect[]>;
  }

  /**
   * Update a record by ID
   */
  async update(id: number, data: Partial<TInsert>): Promise<any | DrizzleError> {
    await db.update(this.table).set(data as any).where(eq(this.idField, id));
    return await this.findBy(this.idField, id, 1);
  }

  /**
   * Delete a record by ID
   */
  async delete(id: number): Promise<any | DrizzleError> {
    return db.delete(this.table).where(eq(this.idField, id));
  }

  /**
   * Find records by a specific field
   */
  async findBy(field: any, value: any, limit = 1): Promise<TSelect[]> {
    return db.select().from(this.table).where(eq(field, value)).limit(limit) as Promise<TSelect[]>;
  }

  /**
   * Check if a record exists by ID
   */
  async exists(id: number): Promise<boolean> {
    try {
      const result = await this.getById(id);
      return result.length > 0;
    } catch {
      return false
    }
  }

  /**
   * Get total count of records
   */
  async count(): Promise<number> {
    return getTotalCount(db, this.table);
  }
}

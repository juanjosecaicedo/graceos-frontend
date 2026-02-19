import {SQL, and, like, eq, desc, asc, sql, inArray, notInArray, isNull, isNotNull} from 'drizzle-orm';
import {PgColumn, PgTable} from 'drizzle-orm/pg-core';
import {MySqlColumn, MySqlTable} from 'drizzle-orm/mysql-core';

export interface FilterConfig {
  search?: {
    field: MySqlColumn | PgColumn;
    value: string;
  };
  status?: {
    field: MySqlColumn | PgColumn;
    value: string;
  };

  [key: string]: {
    field: MySqlColumn | PgColumn;
    value: any;
  } | undefined;
}

export interface PaginationConfig {
  page: number;
  perPage: number;
}

export interface SortConfig {
  field: MySqlColumn | PgColumn;
  direction: 'asc' | 'desc';
}

export interface SortOptions {
  sortBy?: string;
  sortDirection?: 'asc' | 'desc';
}

export interface SearchCriteria {
  where?: SQL;
  offset: number;
  limit: number;
  orderBy?: SQL[];
}

export type FilterRecordType = 'search' | 'exact' | 'in' | 'notIn' | 'isNull' | 'isNotNull'

export class SearchCriteriaBuilder {
  private whereConditions: SQL[] = [];
  private paginationConfig: PaginationConfig;
  private orderByConditions: SQL[] = [];

  constructor(pagination: PaginationConfig) {
    this.paginationConfig = pagination;
  }

  /**
   * Add a search filter (LIKE operation)
   */
  addSearchFilter(field: MySqlColumn | PgColumn, value: string): this {
    if (value && value.trim()) {
      this.whereConditions.push(like(field, `%${value.trim()}%`));
    }
    return this;
  }

  /**
   * Add an exact match filter (EQ operation)
   */
  addExactFilter(field: MySqlColumn | PgColumn, value: any): this {
    if (value !== undefined && value !== null && value !== '') {
      this.whereConditions.push(eq(field, value));
    }
    return this;
  }

  /**
   * Add an IN filter (for arrays)
   */
  addInFilter(field: MySqlColumn | PgColumn, values: any[]): this {
    if (Array.isArray(values)) {
      if (values.length > 0) {
        this.whereConditions.push(inArray(field as any, values));
      } else {
        // Empty array should yield no results
        this.whereConditions.push(sql`1=0`);
      }
    }
    return this;
  }

  /**
   * Add a NOT IN filter (exclude values)
   */
  addNotInFilter(field: MySqlColumn | PgColumn, values: any[]): this {
    if (Array.isArray(values) && values.length > 0) {
      this.whereConditions.push(notInArray(field as any, values));
    }
    return this;
  }

  /**
   * Add an IS NULL filter
   */
  addIsNullFilter(field: MySqlColumn | PgColumn): this {
    this.whereConditions.push(isNull(field));
    return this;
  }

  /**
   * Add an IS NOT NULL filter
   */
  addIsNotNullFilter(field: MySqlColumn | PgColumn): this {
    this.whereConditions.push(isNotNull(field));
    return this;
  }

  /**
   * Add a custom filter condition
   */
  addCustomFilter(condition: SQL): this {
    this.whereConditions.push(condition);
    return this;
  }

  /**
   * Add a sort condition
   */
  addSort(field: MySqlColumn | PgColumn, direction: 'asc' | 'desc' = 'desc'): this {
    const sortCondition = direction === 'asc' ? asc(field) : desc(field);
    this.orderByConditions.push(sortCondition);
    return this;
  }

  /**
   * Add multiple sort conditions
   */
  addSorts(sorts: SortConfig[]): this {
    sorts.forEach(sort => {
      this.addSort(sort.field, sort.direction);
    });
    return this;
  }

  /**
   * Build the final search criteria
   */
  build(): SearchCriteria {
    const offset = (this.paginationConfig.page - 1) * this.paginationConfig.perPage;

    return {
      where: this.whereConditions.length > 0 ? and(...this.whereConditions) : undefined,
      offset,
      limit: this.paginationConfig.perPage,
      orderBy: this.orderByConditions.length > 0 ? this.orderByConditions : undefined
    };
  }

  /**
   * Static method to create a builder with filters and sorting applied
   */
  static create(
    pagination: PaginationConfig,
    filters: Record<string, any>,
    filterConfig: Record<string, {
      field: MySqlColumn | PgColumn;
      type: 'search' | 'exact' | 'in' | 'notIn' | 'isNull' | 'isNotNull'
    }>,
    sortOptions?: SortOptions,
    sortConfig?: Record<string, MySqlColumn | PgColumn>,
    defaultSort?: { field: MySqlColumn | PgColumn; direction: 'asc' | 'desc' }
  ): SearchCriteria {
    const builder = new SearchCriteriaBuilder(pagination);

    // Apply filters
    Object.entries(filters).forEach(([key, value]) => {
      const config = filterConfig[key];
      if (config) {
        if (config.type === 'search' && value !== undefined && value !== null && value !== '') {
          builder.addSearchFilter(config.field, value);
        } else if (config.type === 'exact' && value !== undefined && value !== null && value !== '') {
          builder.addExactFilter(config.field, value);
        } else if (config.type === 'in' && value !== undefined && value !== null && value !== '') {
          builder.addInFilter(config.field, value);
        } else if (config.type === 'notIn' && Array.isArray(value) && value.length > 0) {
          builder.addNotInFilter(config.field, value);
        } else if (config.type === 'isNull' && value === true) {
          builder.addIsNullFilter(config.field);
        } else if (config.type === 'isNotNull' && value === true) {
          builder.addIsNotNullFilter(config.field);
        }
      }
    });

    // Apply sorting
    if (sortOptions?.sortBy && sortConfig?.[sortOptions.sortBy]) {
      const sortField = sortConfig[sortOptions.sortBy];
      const sortDirection = sortOptions.sortDirection || 'desc';
      builder.addSort(sortField, sortDirection);
    } else if (defaultSort) {
      // Apply default sorting if no custom sort is specified
      builder.addSort(defaultSort.field, defaultSort.direction);
    }

    return builder.build();
  }
}

/**
 * Helper function to get total count for pagination
 */
export async function getTotalCount(
  db: any,
  table: MySqlTable | PgTable,
  whereCondition?: SQL
): Promise<number> {
  const query = db.select({count: sql<number>`count(*)`}).from(table);

  if (whereCondition) {
    query.where(whereCondition);
  }

  const result = await query;
  return result[0].count;
}

/**
 * Standard pagination response interface
 */
export interface PaginatedResponse<T> {
  data: T[];
  page: number;
  perPage: number;
  total: number;
}
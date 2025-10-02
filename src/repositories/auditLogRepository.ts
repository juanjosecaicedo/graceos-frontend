import { auditLogs, users } from "@/drizzle/schema";
import { BaseRepository } from "@/repositories/baseRepository";
import { getTotalCount, SearchCriteriaBuilder, SortOptions } from "@/lib/searchCriteriaBuilder";
import {eq, gte, lte, and, sql} from "drizzle-orm";

class AuditLogRepositoryClass extends BaseRepository<typeof auditLogs, typeof auditLogs.$inferInsert, any> {
  constructor() {
    super(auditLogs, auditLogs.id);
  }

  async getAll(
    page = 1,
    perPage = 10,
    filters: {
      search?: string;
      action?: string;
      entity?: string;
      userId?: number;
      success?: string | boolean;
      dateFrom?: string;
      dateTo?: string;
      orderBy?: string;
      orderDirection?: 'asc' | 'desc';
    } = {},
    sortOptions?: SortOptions
  ) {
    const builder = new SearchCriteriaBuilder({ page, perPage });

    if (filters.search) builder.addSearchFilter(this.table.description, filters.search);
    if (filters.action) builder.addExactFilter(this.table.action, filters.action);
    if (filters.entity) builder.addExactFilter(this.table.entity, filters.entity);
    if (filters.userId) builder.addExactFilter(this.table.userId, filters.userId);
    if (filters.success !== undefined && filters.success !== "") {
      const successVal = typeof filters.success === 'string' ? filters.success === 'true' : !!filters.success;
      builder.addExactFilter(this.table.success, successVal as any);
    }

    // Date range on createdAt
    const conditions: any[] = [];
    if (filters.dateFrom) conditions.push(gte(this.table.createdAt, new Date(filters.dateFrom) as any));
    if (filters.dateTo) conditions.push(lte(this.table.createdAt, new Date(filters.dateTo) as any));
    if (conditions.length > 0) {
      const combinedCondition = and(...conditions);
      if (combinedCondition) {
        builder.addCustomFilter(combinedCondition);
      }
    }

    // Sorting
    const sortBy = (filters.orderBy as any) || 'createdAt';
    const sortDir = (filters.orderDirection as any) || 'desc';
    const sortMap: Record<string, any> = {
      createdAt: this.table.createdAt,
      action: this.table.action,
      entity: this.table.entity,
      userId: this.table.userId,
      success: this.table.success,
    };
    const field = sortMap[sortBy] || this.table.createdAt;
    builder.addSort(field, sortDir);

    const criteria = builder.build();

    let query = this.db
      .select({
        id: this.table.id,
        userId: this.table.userId,
        user: {
          email: users.email,
          fullName: sql`CONCAT(${users.firstName}, ' ', ${users.lastName})`.as('fullName')
        },
        action: this.table.action,
        entity: this.table.entity,
        entityId: this.table.entityId,
        description: this.table.description,
        metadata: this.table.metadata,
        ip: this.table.ip,
        userAgent: this.table.userAgent,
        success: this.table.success,
        createdAt: this.table.createdAt,

      })
      .from(this.table)
      .leftJoin(users, eq(this.table.userId, users.id));

    if (criteria.where) query = (query as any).where(criteria.where);
    if (criteria.orderBy && criteria.orderBy.length > 0) query = (query as any).orderBy(...criteria.orderBy);

    const finalQuery = (query as any).limit(criteria.limit).offset(criteria.offset);

    const data = await finalQuery;
    const total = await getTotalCount(this.db, this.table, criteria.where);

    return { data, total, page, perPage };
  }
}

export const AuditLogRepository = new AuditLogRepositoryClass();

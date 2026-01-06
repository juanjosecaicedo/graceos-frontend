// repositories/exports/churchesExportRepository.ts
import { BaseExportRepository } from '@/repositories/exports/baseExportRepository';
import { ExportEntityConfig, ExportFilters, DateRangeFilter } from '@/types/export';
import { churches } from '@/modules/churches/db-schema/churches';
import { members } from '@/modules/members/db-schema/members';
import { db } from '@/drizzle/db';
import { sql, and, eq, aliasedTable } from 'drizzle-orm';

export class ChurchesExportRepository extends BaseExportRepository {
  protected table = churches;
  protected joins = [];

  async getExportData(
    entityConfig: ExportEntityConfig,
    filters?: ExportFilters,
    dateRange?: DateRangeFilter,
    customFields?: string[],
    limit?: number,
    offset?: number
  ): Promise<any[]> {
    const parentChurches = aliasedTable(churches, "parentChurches");
    const responsible = aliasedTable(members, "responsible");
    
    const selectObject = this.buildSelectObject(entityConfig, customFields);

    // Add computed fields
    if (selectObject.parentChurchName) {
      selectObject.parentChurchName = parentChurches.name;
    }
    if (selectObject.responsibleName) {
      selectObject.responsibleName = sql`CONCAT(${responsible.firstName}, ' ', ${responsible.lastName})`.as("responsibleName");
    }

    let query = db.select(selectObject).from(this.table)
      .leftJoin(parentChurches, eq(churches.parentChurchId, parentChurches.id))
      .leftJoin(responsible, eq(churches.responsibleId, responsible.id));

    const conditions = this.buildWhereConditions(entityConfig, filters, dateRange);
    if (conditions.length > 0) {
      query = query.where(and(...conditions)) as any;
    }

    query = query.orderBy(churches.name) as any;

    if (limit !== undefined) {
      query = query.limit(limit) as any;
    }
    if (offset !== undefined) {
      query = query.offset(offset) as any;
    }

    return await query;
  }

  protected getDbField(key: string): any {
    const parentChurches = aliasedTable(churches, "parentChurches");
    const responsible = aliasedTable(members, "responsible");

    const fieldMap: Record<string, any> = {
      id: churches.id,
      name: churches.name,
      type: churches.type,
      address: churches.address,
      city: churches.city,
      state: churches.state,
      phone: churches.phone,
      email: churches.email,
      foundationDate: churches.foundationDate,
      status: churches.status,
      notes: churches.notes,
      createdAt: churches.createdAt,
      updatedAt: churches.updatedAt,
      parentChurchName: parentChurches.name,
      responsibleName: sql`CONCAT(${responsible.firstName}, ' ', ${responsible.lastName})`,
      search: churches.name
    };

    return fieldMap[key];
  }
}

import { BaseExportRepository } from '@/repositories/exports/baseExportRepository';
import { ExportEntityConfig, ExportFilters, DateRangeFilter } from '@/types/export';
import { inventory, members } from '@/drizzle/schema';
import { db } from '@/drizzle/db';
import { eq, sql, and } from 'drizzle-orm';

export class InventoryExportRepository extends BaseExportRepository {
  protected table = inventory;
  protected joins = [
    { table: members, condition: eq(inventory.responsibleId, members.id), type: 'left' }
  ];

  async getExportData(
    entityConfig: ExportEntityConfig,
    filters?: ExportFilters,
    dateRange?: DateRangeFilter,
    customFields?: string[],
    limit?: number,
    offset?: number
  ): Promise<any[]> {
    // Build select object
    const selectObject = this.buildSelectObject(entityConfig, customFields);

    // Add computed fields
    if (selectObject.responsible) {
      selectObject.responsible = sql`CONCAT(${members.firstName}, ' ', ${members.lastName})`.as("responsible");
    }

    let query = db.select(selectObject)
      .from(this.table)
      .leftJoin(members, eq(inventory.responsibleId, members.id));

    // Build where conditions
    const conditions = this.buildWhereConditions(entityConfig, filters, dateRange);
    if (conditions.length > 0) {
      query = query.where(and(...conditions)) as any;
    }

    // Add default ordering
    query = query.orderBy(inventory.createdAt) as any;

    // Add pagination
    if (limit !== undefined) {
      query = query.limit(limit) as any;
    }
    if (offset !== undefined) {
      query = query.offset(offset) as any;
    }

    return await query;
  }

  protected getDbField(key: string): any {
    const fieldMap: Record<string, any> = {
      id: inventory.id,
      name: inventory.name,
      description: inventory.description,
      code: inventory.code,
      category: inventory.category,
      condition: inventory.condition,
      location: inventory.location,
      acquisitionValue: inventory.acquisitionValue,
      acquisitionDate: inventory.acquisitionDate,
      responsibleId: inventory.responsibleId,
      notes: inventory.notes,
      createdAt: inventory.createdAt,
      updatedAt: inventory.updatedAt,
      // Computed fields
      responsible: sql`CONCAT(${members.firstName}, ' ', ${members.lastName})`,
      search: inventory.name
    };

    return fieldMap[key];
  }
}
// repositories/exports/incomesExportRepository.ts
import { BaseExportRepository } from '@/repositories/exports/baseExportRepository';
import { ExportEntityConfig, ExportFilters, DateRangeFilter } from '@/types/export';
import { incomes, incomeCategories } from '@/modules/incomes/db-schema/incomes';
import { churches } from '@/modules/churches/db-schema/churches';
import { members } from '@/modules/members/db-schema/members';
import { db } from '@/drizzle/db';
import { sql, and, eq } from 'drizzle-orm';

export class IncomesExportRepository extends BaseExportRepository {
  protected table = incomes;
  protected joins = [];

  async getExportData(
    entityConfig: ExportEntityConfig,
    filters?: ExportFilters,
    dateRange?: DateRangeFilter,
    customFields?: string[],
    limit?: number,
    offset?: number
  ): Promise<any[]> {
    const selectObject = this.buildSelectObject(entityConfig, customFields);

    if (selectObject.categoryName) {
      selectObject.categoryName = incomeCategories.name;
    }
    if (selectObject.churchName) {
      selectObject.churchName = churches.name;
    }
    if (selectObject.memberName) {
      selectObject.memberName = sql`CONCAT(${members.firstName}, ' ', ${members.lastName})`.as("memberName");
    }

    let query = db.select(selectObject).from(this.table)
      .leftJoin(incomeCategories, eq(incomes.categoryId, incomeCategories.id))
      .leftJoin(churches, eq(incomes.churchId, churches.id))
      .leftJoin(members, eq(incomes.memberId, members.id));

    const conditions = this.buildWhereConditions(entityConfig, filters, dateRange);
    if (conditions.length > 0) {
      query = query.where(and(...conditions)) as any;
    }

    query = query.orderBy(incomes.date) as any;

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
      id: incomes.id,
      name: incomes.name,
      amount: incomes.amount,
      donor: incomes.donor,
      date: incomes.date,
      createdAt: incomes.createdAt,
      updatedAt: incomes.updatedAt,
      categoryId: incomes.categoryId,
      categoryName: incomeCategories.name,
      churchName: churches.name,
      memberName: sql`CONCAT(${members.firstName}, ' ', ${members.lastName})`,
      search: sql`CONCAT(${incomes.name}, ' ', COALESCE(${incomes.donor}, ''))`
    };

    return fieldMap[key];
  }

  /**
   * Obtiene las categorías de ingresos que tienen registros asociados
   */
  async getDistinctCategories(): Promise<{ id: number; name: string }[]> {
    try {
      const result = await db
        .selectDistinct({
          id: incomeCategories.id,
          name: incomeCategories.name
        })
        .from(incomeCategories)
        .innerJoin(this.table, eq(incomes.categoryId, incomeCategories.id))
        .orderBy(incomeCategories.name);

      return result as { id: number; name: string }[];
    } catch (error) {
      console.error('Error getting distinct categories:', error);
      return [];
    }
  }
}

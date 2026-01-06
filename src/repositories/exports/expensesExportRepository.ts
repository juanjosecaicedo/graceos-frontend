// repositories/exports/expensesExportRepository.ts
import { BaseExportRepository } from '@/repositories/exports/baseExportRepository';
import { ExportEntityConfig, ExportFilters, DateRangeFilter } from '@/types/export';
import { expenses, expenseCategories } from '@/modules/expenses/db-schema/expenses';
import { churches } from '@/modules/churches/db-schema/churches';
import { db } from '@/drizzle/db';
import { sql, and, eq } from 'drizzle-orm';

export class ExpensesExportRepository extends BaseExportRepository {
  protected table = expenses;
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
      selectObject.categoryName = expenseCategories.name;
    }
    if (selectObject.churchName) {
      selectObject.churchName = churches.name;
    }

    let query = db.select(selectObject).from(this.table)
      .leftJoin(expenseCategories, eq(expenses.categoryId, expenseCategories.id))
      .leftJoin(churches, eq(expenses.churchId, churches.id));

    const conditions = this.buildWhereConditions(entityConfig, filters, dateRange);
    if (conditions.length > 0) {
      query = query.where(and(...conditions)) as any;
    }

    query = query.orderBy(expenses.date) as any;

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
      id: expenses.id,
      name: expenses.name,
      amount: expenses.amount,
      date: expenses.date,
      createdAt: expenses.createdAt,
      updatedAt: expenses.updatedAt,
      categoryName: expenseCategories.name,
      churchName: churches.name,
      search: expenses.name
    };

    return fieldMap[key];
  }
}

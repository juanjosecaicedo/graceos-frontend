// repositories/exports/invoicesExportRepository.ts
import { BaseExportRepository } from '@/repositories/exports/baseExportRepository';
import { ExportEntityConfig, ExportFilters, DateRangeFilter } from '@/types/export';
import { invoices } from '@/modules/invoices/db-schema/invoices';
import { churches } from '@/modules/churches/db-schema/churches';
import { db } from '@/drizzle/db';
import { sql, and, eq } from 'drizzle-orm';

export class InvoicesExportRepository extends BaseExportRepository {
  protected table = invoices;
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

    if (selectObject.churchName) {
      selectObject.churchName = churches.name;
    }

    let query = db.select(selectObject).from(this.table)
      .leftJoin(churches, eq(invoices.churchId, churches.id));

    const conditions = this.buildWhereConditions(entityConfig, filters, dateRange);
    if (conditions.length > 0) {
      query = query.where(and(...conditions)) as any;
    }

    query = query.orderBy(invoices.issueDate) as any;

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
      id: invoices.id,
      invoiceNumber: invoices.invoiceNumber,
      prefix: invoices.prefix,
      status: invoices.status,
      provider: invoices.provider,
      subtotalAmount: invoices.subtotalAmount,
      taxAmount: invoices.taxAmount,
      totalAmount: invoices.totalAmount,
      issueDate: invoices.issueDate,
      dueDate: invoices.dueDate,
      customerName: invoices.customerName,
      customerIdentification: invoices.customerIdentification,
      customerEmail: invoices.customerEmail,
      createdAt: invoices.createdAt,
      churchName: churches.name,
      search: sql`CONCAT(${invoices.invoiceNumber}, ' ', ${invoices.customerName})`
    };

    return fieldMap[key];
  }
}

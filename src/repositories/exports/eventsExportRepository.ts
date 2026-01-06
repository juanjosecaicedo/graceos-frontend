// repositories/exports/eventsExportRepository.ts
import { BaseExportRepository } from '@/repositories/exports/baseExportRepository';
import { ExportEntityConfig, ExportFilters, DateRangeFilter } from '@/types/export';
import { events } from '@/modules/events/db-schema/events';
import { churches } from '@/modules/churches/db-schema/churches';
import { db } from '@/drizzle/db';
import { sql, and, eq } from 'drizzle-orm';

export class EventsExportRepository extends BaseExportRepository {
  protected table = events;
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
      .leftJoin(churches, eq(events.churchId, churches.id));

    const conditions = this.buildWhereConditions(entityConfig, filters, dateRange);
    if (conditions.length > 0) {
      query = query.where(and(...conditions)) as any;
    }

    query = query.orderBy(events.start) as any;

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
      id: events.id,
      title: events.title,
      description: events.description,
      category: events.category,
      start: events.start,
      end: events.end,
      location: events.location,
      expectedAttendees: events.expectedAttendees,
      createdAt: events.createdAt,
      updatedAt: events.updatedAt,
      churchName: churches.name,
      search: events.title
    };

    return fieldMap[key];
  }
}

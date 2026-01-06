// repositories/baseExportRepository.ts
import { ExportableRepository, ExportEntityConfig, ExportFilters, DateRangeFilter } from '@/types/export';
import { db } from '@/drizzle/db';
import { sql, and, gte, lte, like, eq, inArray, or } from 'drizzle-orm';

export abstract class BaseExportRepository implements ExportableRepository {
  protected abstract table: any;
  protected abstract joins: any[];

  abstract getExportData(
    entityConfig: ExportEntityConfig,
    filters?: ExportFilters,
    dateRange?: DateRangeFilter,
    customFields?: string[],
    limit?: number,
    offset?: number
  ): Promise<any[]>;

  /**
   * Get total count for filters
   */
  async getCount(
    entityConfig: ExportEntityConfig,
    filters?: ExportFilters,
    dateRange?: DateRangeFilter
  ): Promise<number> {
    const conditions = this.buildWhereConditions(entityConfig, filters, dateRange);
    
    const query = db.select({ count: sql<number>`count(*)` })
      .from(this.table);

    if (conditions.length > 0) {
      query.where(and(...conditions));
    }

    const result = await query;
    return result[0]?.count || 0;
  }

  /**
   * Build where conditions based on filters and entity config
   */
  protected buildWhereConditions(
    entityConfig: ExportEntityConfig,
    filters?: ExportFilters,
    dateRange?: DateRangeFilter
  ): any[] {
    const conditions = [];

    // Apply filters
    if (filters && entityConfig.filterableFields) {
      entityConfig.filterableFields.forEach(filterField => {
        const filterValue = filters[filterField.key];
        if (filterValue !== undefined && filterValue !== null && filterValue !== '') {
          const dbField = this.getDbField(filterField.key);

          switch (filterField.type) {
            case 'search':
              conditions.push(like(dbField, `%${filterValue}%`));
              break;
            case 'select':
              conditions.push(eq(dbField, filterValue));
              break;
            case 'multiselect':
              if (Array.isArray(filterValue) && filterValue.length > 0) {
                conditions.push(inArray(dbField, filterValue));
              }
              break;
            case 'boolean':
              conditions.push(eq(dbField, Boolean(filterValue)));
              break;
            case 'number':
              if (filterValue.min !== undefined) {
                conditions.push(gte(dbField, filterValue.min));
              }
              if (filterValue.max !== undefined) {
                conditions.push(lte(dbField, filterValue.max));
              }
              break;
          }
        }
      });
    }

    // Apply date range
    if (dateRange && entityConfig.dateFields) {
      const dateFieldConfig = entityConfig.dateFields.find(df => df.key === dateRange.dateField)
        || entityConfig.dateFields[0]; // Default to first date field

      if (dateFieldConfig) {
        const dbField = this.getDbField(dateFieldConfig.key);
        if (dbField) {
          if (dateRange.startDate) {
            conditions.push(gte(sql`DATE(${dbField})`, sql`DATE(${dateRange.startDate})`));
          }
          if (dateRange.endDate) {
            // Para asegurar que incluimos todo el día de la fecha final si el campo tiene hora
            // Usamos DATE() en la comparación de MySQL para comparar solo las partes de fecha
            conditions.push(lte(sql`DATE(${dbField})`, sql`DATE(${dateRange.endDate})`));
          }
        }
      }
    }

    return conditions;
  }

  /**
   * Get database field for a given key (to be implemented by subclasses)
   */
  protected abstract getDbField(key: string): any;

  /**
   * Build select object based on entity config and custom fields
   */
  protected buildSelectObject(entityConfig: ExportEntityConfig, customFields?: string[]): Record<string, any> {
    const fieldsToSelect = customFields || entityConfig.fields.map(f => f.key);
    const selectObject: Record<string, any> = {};

    fieldsToSelect.forEach(fieldKey => {
      const fieldConfig = entityConfig.fields.find(f => f.key === fieldKey);
      if (fieldConfig) {
        const dbField = this.getDbField(fieldKey);

        // Note: Formatting is now handled in beforeExport or Client-side
        selectObject[fieldKey] = dbField;
      }
    });

    return selectObject;
  }

  /**
   * Get distinct values for a field (for filter options)
   */
  async getDistinctValues(fieldKey: string): Promise<string[]> {
    try {
      const dbField = this.getDbField(fieldKey);
      const result = await db
        .selectDistinct({ value: dbField })
        .from(this.table)
        .where(sql`${dbField} IS NOT NULL AND ${dbField} != ''`);

      return result.map(r => r.value).filter(Boolean);
    } catch (error) {
      console.error(`Error getting distinct values for ${fieldKey}:`, error);
      return [];
    }
  }

  /**
   * Get date range bounds for a date field
   */
  async getDateRangeBounds(dateField: any): Promise<{
    minDate: string | null;
    maxDate: string | null;
  }> {
    try {
      const result = await db
        .select({
          minDate: sql<string>`MIN(DATE(${dateField}))`,
          maxDate: sql<string>`MAX(DATE(${dateField}))`
        })
        .from(this.table);

      return {
        minDate: result[0]?.minDate || null,
        maxDate: result[0]?.maxDate || null
      };
    } catch (error) {
      console.error('Error getting date range bounds:', error);
      return { minDate: null, maxDate: null };
    }
  }
}
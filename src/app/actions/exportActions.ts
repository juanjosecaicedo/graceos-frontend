// actions/exportActions.ts
'use server';

import { ExportOptions, ExportResult } from '@/types/export';
import { ExportServiceFactory, ExportableEntity } from '@/lib/exportFactory';

/**
 * Universal export action for any entity
 */
export async function exportEntity(
  entity: ExportableEntity,
  options: Omit<ExportOptions, 'entityConfig'>
): Promise<ExportResult> {
  try {
    const service = ExportServiceFactory.getExportService(entity);
    const entityConfig = service.getEntityConfig();

    return await service.export({
      ...options,
      entityConfig
    });
  } catch (error) {
    console.error('Export action error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Error durante la exportación'
    };
  }
}

/**
 * Get export preview for any entity
 */
export async function getEntityExportPreview(
  entity: ExportableEntity,
  filters?: any,
  dateRange?: { startDate?: string; endDate?: string; dateField?: string }
) {
  try {
    const service = ExportServiceFactory.getExportService(entity);
    return await service.getPreview(filters, dateRange);
  } catch (error) {
    console.error('Preview error:', error);
    return [];
  }
}

/**
 * Get export statistics for any entity
 */
export async function getEntityExportStats(
  entity: ExportableEntity,
  filters?: any,
  dateRange?: { startDate?: string; endDate?: string; dateField?: string }
) {
  try {
    const service = ExportServiceFactory.getExportService(entity);
    return await service.getExportStats(filters, dateRange);
  } catch (error) {
    console.error('Stats error:', error);
    return {
      totalRecords: 0,
      estimatedSizes: { csv: '0 Bytes', excel: '0 Bytes', pdf: '0 Bytes' }
    };
  }
}

/**
 * Get filter options for any entity
 */
export async function getEntityFilterOptions(entity: ExportableEntity) {
  try {
    const service = ExportServiceFactory.getExportService(entity);
    return await service.getFilterOptions();
  } catch (error) {
    console.error('Filter options error:', error);
    return {};
  }
}

/**
 * Get entity configuration
 */
export async function getEntityConfiguration(entity: ExportableEntity) {
  try {
    return ExportServiceFactory.getEntityConfig(entity);
  } catch (error) {
    console.error('Entity config error:', error);
    return null;
  }
}

/**
 * Get all available entities
 */
export async function getAvailableEntities() {
  try {
    return ExportServiceFactory.getAvailableEntities();
  } catch (error) {
    console.error('Available entities error:', error);
    return [];
  }
}

/**
 * Export multiple formats for an entity
 */
export async function exportEntityMultiple(
  entity: ExportableEntity,
  formats: ('csv' | 'excel' | 'pdf')[],
  filters?: any,
  dateRange?: { startDate?: string; endDate?: string; dateField?: string }
): Promise<Record<string, ExportResult>> {
  try {
    const service = ExportServiceFactory.getExportService(entity);
    const entityConfig = service.getEntityConfig();

    return await service.exportMultiple(formats, {
      filters,
      dateRange,
      entityConfig,
      filename: `${entityConfig.name}_multiple`
    });
  } catch (error) {
    console.error('Multiple export error:', error);
    return {};
  }
}

/**
 * Bulk export multiple entities
 */
export async function bulkExportEntities(
  entities: ExportableEntity[],
  format: 'csv' | 'excel' | 'pdf',
  options: {
    filters?: Record<string, any>;
    dateRange?: { startDate?: string; endDate?: string; dateField?: string };
  } = {}
): Promise<Record<ExportableEntity, ExportResult>> {
  try {
    return await ExportServiceFactory.bulkExport(entities, format, options);
  } catch (error) {
    console.error('Bulk export error:', error);
    //@ts-ignore
    return {};
  }
}

/**
 * Export with custom field selection
 */
export async function exportEntityCustomFields(
  entity: ExportableEntity,
  format: 'csv' | 'excel' | 'pdf',
  customFields: string[],
  filters?: any,
  dateRange?: { startDate?: string; endDate?: string; dateField?: string }
): Promise<ExportResult> {
  try {
    const service = ExportServiceFactory.getExportService(entity);
    const entityConfig = service.getEntityConfig();

    return await service.export({
      format,
      entityConfig,
      filters,
      dateRange,
      customFields,
      filename: `${entityConfig.name}_custom`
    });
  } catch (error) {
    console.error('Custom fields export error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Error durante la exportación'
    };
  }
}

// Backward compatibility - Specific entity actions
export const exportInventory = (options: Omit<ExportOptions, 'entityConfig'>) =>
  exportEntity('inventory', options);

export const getInventoryExportPreview = (filters?: any, dateRange?: any) =>
  getEntityExportPreview('inventory', filters, dateRange);

export const getInventoryExportStats = (filters?: any, dateRange?: any) =>
  getEntityExportStats('inventory', filters, dateRange);

export const getInventoryFilterOptions = () =>
  getEntityFilterOptions('inventory');

export const exportMembers = (options: Omit<ExportOptions, 'entityConfig'>) =>
  exportEntity('members', options);

export const getMembersExportPreview = (filters?: any, dateRange?: any) =>
  getEntityExportPreview('members', filters, dateRange);

export const getMembersExportStats = (filters?: any, dateRange?: any) =>
  getEntityExportStats('members', filters, dateRange);

export const getMembersFilterOptions = () =>
  getEntityFilterOptions('members');
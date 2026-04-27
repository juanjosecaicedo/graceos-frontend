'use server';

import { ExportServiceFactory, ExportableEntity } from '@/lib/exportFactory';
import { ExportFilters, DateRangeFilter, ExportResult } from '@/types/export';

/**
 * Obtener entidades disponibles para exportar
 */
export async function getAvailableEntitiesAction() {
  return ExportServiceFactory.getAvailableEntities();
}

/**
 * Obtener configuración de una entidad
 */
export async function getEntityConfigAction(entity: ExportableEntity): Promise<{
  success: boolean;
  config?: any;
  filterOptions?: Record<string, any>;
  error?: string;
}> {
  try {
    const service = ExportServiceFactory.getExportService(entity);
    const config = service.getEntityConfig();

    // Limpiar funciones de la configuración antes de enviarla al cliente
    const serializableConfig = {
      ...config,
      fields: config.fields.map(field => {
        const { format, ...rest } = field;
        return {
          ...rest,
          // Si es una función, la removemos para el cliente (la usaremos solo en el servidor)
          // Si es un string, lo dejamos
          format: typeof format === 'string' ? format : undefined
        };
      }),
      filterableFields: config.filterableFields?.map(field => {
        const { getOptions, ...rest } = field;
        return rest;
      })
    };

    return {
      success: true,
      config: serializableConfig,
      filterOptions: await service.getFilterOptions()
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Error al obtener la configuración'
    };
  }
}

/**
 * Obtener previsualización paginada
 */
export async function getPreviewAction(
  entity: ExportableEntity,
  filters?: ExportFilters,
  dateRange?: DateRangeFilter,
  page: number = 1,
  pageSize: number = 10
): Promise<{
  success: boolean;
  data?: any[];
  total?: number;
  page?: number;
  pageSize?: number;
  totalPages?: number;
  error?: string;
}> {
  try {
    const service = ExportServiceFactory.getExportService(entity);
    const preview = await service.getPreview(filters, dateRange, page, pageSize);
    return {
      success: true,
      ...preview
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Error al obtener la previsualización'
    };
  }
}

/**
 * Obtener estadísticas de exportación
 */
export async function getExportStatsAction(
  entity: ExportableEntity,
  filters?: ExportFilters,
  dateRange?: DateRangeFilter
): Promise<{
  success: boolean;
  totalRecords?: number;
  estimatedSizes?: Record<string, string>;
  error?: string;
}> {
  try {
    const service = ExportServiceFactory.getExportService(entity);
    const stats = await service.getExportStats(filters, dateRange);
    return {
      success: true,
      ...stats
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Error al obtener las estadísticas'
    };
  }
}

/**
 * Exportar datos
 */
export async function exportDataAction(
  entity: ExportableEntity,
  format: 'csv' | 'excel' | 'pdf',
  filters?: ExportFilters,
  dateRange?: DateRangeFilter,
  customFields?: string[]
): Promise<{ success: boolean; data?: string; filename?: string; mimeType?: string; error?: string }> {
  try {
    const service = ExportServiceFactory.getExportService(entity);
    const config = service.getEntityConfig();
    
    const result = await service.export({
      format,
      entityConfig: config,
      filters,
      dateRange,
      customFields,
      filename: config.name
    });

    if (result.success && result.data) {
      // Convertir Buffer a base64 para enviarlo al cliente
      return {
        success: true,
        data: result.data.toString('base64'),
        filename: result.filename,
        mimeType: result.mimeType
      };
    }

    return {
      success: false,
      error: result.error || 'Error desconocido durante la exportación'
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Error al procesar la exportación'
    };
  }
}

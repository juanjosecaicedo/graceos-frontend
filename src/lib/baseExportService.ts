// lib/baseExportService.ts
import {
  ExportOptions,
  ExportResult,
  ExportFilters,
  DateRangeFilter,
  EntityExportService,
  ExportEntityConfig
} from '@/types/export';
import { ExportUtils } from '@/lib/exportUtils';

export class UniversalExportService {
  private entityService: EntityExportService;

  constructor(entityService: EntityExportService) {
    this.entityService = entityService;
  }

  /**
   * Main export method
   */
  async export(options: ExportOptions): Promise<ExportResult> {
    try {
      const entityConfig = this.entityService.getEntityConfig();
      const repository = this.entityService.getRepository();

      // Get data from repository
      let data = await repository.getExportData(
        entityConfig,
        options.filters,
        options.dateRange,
        options.customFields
      );

      // Apply before export hook
      if (this.entityService.beforeExport) {
        data = await this.entityService.beforeExport(data);
      }

      // Build headers
      const headers = this.buildHeaders(entityConfig, options.customFields);

      // Generate filename
      const dateRangeSuffix = ExportUtils.formatDateRangeForFilename(options.dateRange);
      const baseName = options.filename || `${entityConfig.name}${dateRangeSuffix}`;
      const filename = ExportUtils.generateFilename(baseName, options.format);

      let exportData: Buffer;
      let mimeType: string;

      switch (options.format) {
        case 'csv':
          const csvData = ExportUtils.generateCSV(data, headers);
          exportData = Buffer.from(csvData, 'utf-8');
          mimeType = ExportUtils.getMimeType('csv');
          break;

        case 'excel':
          exportData = ExportUtils.generateExcel(data, headers, entityConfig.displayName);
          mimeType = ExportUtils.getMimeType('excel');
          break;

        case 'pdf':
          exportData = ExportUtils.generatePDF(data, headers, `Reporte de ${entityConfig.displayName}`);
          mimeType = ExportUtils.getMimeType('pdf');
          break;

        default:
          throw new Error(`Formato no soportado: ${options.format}`);
      }

      let result: ExportResult = {
        success: true,
        data: exportData,
        filename,
        mimeType
      };

      // Apply after export hook
      if (this.entityService.afterExport) {
        result = await this.entityService.afterExport(result);
      }

      return result;

    } catch (error) {
      console.error('Export error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Error desconocido durante la exportación'
      };
    }
  }

  /**
   * Build headers from entity config
   */
  private buildHeaders(entityConfig: ExportEntityConfig, customFields?: string[]): Record<string, string> {
    const fieldsToUse = customFields || entityConfig.fields.map(f => f.key);
    const headers: Record<string, string> = {};

    fieldsToUse.forEach(fieldKey => {
      const fieldConfig = entityConfig.fields.find(f => f.key === fieldKey);
      if (fieldConfig) {
        headers[fieldKey] = fieldConfig.label;
      }
    });

    return headers;
  }

  /**
   * Export multiple formats at once
   */
  async exportMultiple(
    formats: ('csv' | 'excel' | 'pdf')[],
    baseOptions: Omit<ExportOptions, 'format'>
  ): Promise<Record<string, ExportResult>> {
    const results: Record<string, ExportResult> = {};

    for (const format of formats) {
      results[format] = await this.export({
        ...baseOptions,
        format
      });
    }

    return results;
  }

  /**
   * Get preview data with pagination and count
   */
  async getPreview(
    filters?: ExportFilters,
    dateRange?: DateRangeFilter,
    page: number = 1,
    pageSize: number = 10
  ): Promise<{
    data: any[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  }> {
    const entityConfig = this.entityService.getEntityConfig();
    const repository = this.entityService.getRepository();

    const limit = pageSize;
    const offset = (page - 1) * pageSize;

    const [data, total] = await Promise.all([
      repository.getExportData(entityConfig, filters, dateRange, undefined, limit, offset),
      repository.getCount(entityConfig, filters, dateRange)
    ]);

    return {
      data,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize)
    };
  }

  /**
   * Get export statistics
   */
  async getExportStats(filters?: ExportFilters, dateRange?: DateRangeFilter): Promise<{
    totalRecords: number;
    estimatedSizes: Record<string, string>;
  }> {
    const entityConfig = this.entityService.getEntityConfig();
    const repository = this.entityService.getRepository();

    const data = await repository.getExportData(entityConfig, filters, dateRange);
    const headers = this.buildHeaders(entityConfig);

    // Estimate sizes
    const csvData = ExportUtils.generateCSV(data, headers);
    const csvSize = Buffer.byteLength(csvData, 'utf8');

    const excelBuffer = ExportUtils.generateExcel(data, headers);
    const excelSize = excelBuffer.length;

    const pdfBuffer = ExportUtils.generatePDF(data, headers);
    const pdfSize = pdfBuffer.length;

    return {
      totalRecords: data.length,
      estimatedSizes: {
        csv: this.formatBytes(csvSize),
        excel: this.formatBytes(excelSize),
        pdf: this.formatBytes(pdfSize)
      }
    };
  }

  /**
   * Get filter options from entity service
   */
  async getFilterOptions(): Promise<Record<string, any>> {
    if (this.entityService.getFilterOptions) {
      return await this.entityService.getFilterOptions();
    }
    return {};
  }

  /**
   * Get entity configuration
   */
  getEntityConfig(): ExportEntityConfig {
    return this.entityService.getEntityConfig();
  }

  /**
   * Format bytes to human readable string
   */
  private formatBytes(bytes: number, decimals = 2): string {
    if (bytes === 0) return '0 Bytes';

    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];

    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  }
}
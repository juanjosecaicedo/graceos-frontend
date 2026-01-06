export interface ExportFilters {
  [key: string]: any;
}

export interface DateRangeFilter {
  startDate?: string;
  endDate?: string;
  dateField?: string;
}

export interface ExportFieldConfig {
  key: string;
  label: string;
  type?: 'string' | 'number' | 'date' | 'boolean' | 'enum';
  format?: string | ((value: any) => string);
}

export interface ExportEntityConfig {
  name: string;
  displayName: string;
  fields: ExportFieldConfig[];
  defaultFields?: string[]; // Campos por defecto para exportación rápida
  filterableFields?: FilterableField[];
  dateFields?: DateField[];
  sortableFields?: SortableField[];
}

export interface FilterableField {
  key: string;
  label: string;
  type: 'search' | 'select' | 'multiselect' | 'boolean' | 'date' | 'number';
  options?: { value: string; label: string }[];
  getOptions?: () => Promise<{ value: string; label: string }[]>;
}

export interface DateField {
  key: string;
  label: string;
  dbField: any; // Campo de la base de datos
}

export interface SortableField {
  key: string;
  label: string;
  dbField: any;
}

export interface ExportOptions {
  format: 'csv' | 'excel' | 'pdf';
  filters?: ExportFilters;
  dateRange?: DateRangeFilter;
  filename?: string;
  includeHeaders?: boolean;
  customFields?: string[];
  entityConfig: ExportEntityConfig;
}

export interface ExportResult {
  success: boolean;
  data?: Buffer;
  filename?: string;
  mimeType?: string;
  error?: string;
}

export interface ExportableRepository {
  getExportData(
    entityConfig: ExportEntityConfig,
    filters?: ExportFilters,
    dateRange?: DateRangeFilter,
    customFields?: string[],
    limit?: number,
    offset?: number
  ): Promise<any[]>;
  getCount(
    entityConfig: ExportEntityConfig,
    filters?: ExportFilters,
    dateRange?: DateRangeFilter
  ): Promise<number>;
}

export interface EntityExportService {
  getEntityConfig(): ExportEntityConfig;
  getRepository(): ExportableRepository;
  getFilterOptions?(): Promise<Record<string, any>>;
  beforeExport?(data: any[]): Promise<any[]>;
  afterExport?(result: ExportResult): Promise<ExportResult>;
}
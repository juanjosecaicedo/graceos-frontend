// Laravel API types
export interface LaravelExportColumn {
  key: string
  label: string
}

export interface LaravelEntitySchema {
  columns: LaravelExportColumn[]
  filters: string[]
  sorts: string[]
}

export type LaravelExportSchema = Record<string, LaravelEntitySchema>

export interface LaravelExportPreview {
  columns: LaravelExportColumn[]
  rows: Record<string, string | null>[]
  total: number
  per_page: number
  current_page: number
  last_page: number
}

// Legacy types (kept for backward compatibility)
export interface ExportFilters {
  [key: string]: unknown
}

export interface DateRangeFilter {
  startDate?: string
  endDate?: string
  dateField?: string
}

export interface ExportFieldConfig {
  key: string
  label: string
  type?: 'string' | 'number' | 'date' | 'boolean' | 'enum'
  format?: string | ((value: unknown) => string)
}

export interface ExportEntityConfig {
  name: string
  displayName: string
  fields: ExportFieldConfig[]
  defaultFields?: string[]
  filterableFields?: FilterableField[]
  dateFields?: DateField[]
  sortableFields?: SortableField[]
}

export interface FilterableField {
  key: string
  label: string
  type: 'search' | 'select' | 'multiselect' | 'boolean' | 'date' | 'number'
  options?: { value: string; label: string }[]
  getOptions?: () => Promise<{ value: string; label: string }[]>
}

export interface DateField {
  key: string
  label: string
  dbField: string
}

export interface SortableField {
  key: string
  label: string
  dbField: string
}

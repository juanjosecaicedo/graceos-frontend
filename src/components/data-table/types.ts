import type {
  ColumnDef,
  Table,
  RowData,
  ColumnSizingState,
  ColumnResizeMode,
} from "@tanstack/react-table";
import type { DateRange } from "react-day-picker";

export type { ColumnSizingState, ColumnResizeMode };

export interface DataTableProps<TData extends RowData = RowData, TValue = unknown> {
  columns: ColumnDef<TData, TValue>[]
  data: TData[]
  searchKey?: string
  searchPlaceholder?: string
  onEdit?: (item: TData) => void
  onDelete?: (id: string) => void
  onRefresh?: () => void
  filters?: DataTableFilter[]
  loading?: boolean
  pagination?: {
    page: number
    pageSize: number
    total: number
    onPageChange: (page: number) => void
    onPageSizeChange: (pageSize: number) => void
  }

  toolbar?: React.ReactNode
  enableSelection?: boolean
  enableSorting?: boolean
  enableColumnVisibility?: boolean
  /** Habilita el botón y Sheet para reordenar columnas con persistencia en localStorage */
  enableColumnOrdering?: boolean
  /** Habilita el redimensionamiento manual de columnas arrastrando el borde del header */
  enableColumnSizing?: boolean
  /** Modo de redimensionamiento: 'onChange' (en tiempo real) o 'onEnd' (al soltar). Default: 'onChange' */
  columnResizeMode?: ColumnResizeMode
  /** Clave personalizada para guardar el orden y tamaños de columnas en localStorage */
  storageKey?: string
  /** Identificador único de la tabla para localStorage */
  tableId?: string
  /** Callback opcional que se ejecuta cuando cambia el orden de las columnas */
  onColumnOrderChange?: (newOrder: string[]) => void
  /** Callback opcional que se ejecuta cuando cambian los tamaños de las columnas */
  onColumnSizingChange?: (columnSizing: ColumnSizingState) => void
  enableSearch?: boolean
  emptyMessage?: string
  showConfirmOnDelete?: boolean
  deleteConfirmTitle?: string
  deleteConfirmDescription?: string
  deleteConfirmButtonText?: string
  deleteCancelButtonText?: string
  onRowClick?: (item: TData) => void
  /** Resalta la fila abierta en un panel de detalle */
  isRowActive?: (item: TData) => boolean
  /** Valor controlado del input de búsqueda (ej. sincronizado con URL) */
  searchValue?: string
  onSearchChange?: (value: string) => void
  /** Valor controlado del filtro de iglesia */
  churchValue?: number | null
  onChangeChurch?: (id: number | undefined) => void
  /** Callback atómico para limpiar todos los filtros */
  onResetFilters?: () => void
  /** Opciones disponibles para ordenar */
  sortOptions?: { value: string; label: string }[]
  /** Clave de sort actualmente seleccionada */
  sortKey?: string
  /** Dirección de sort actualmente seleccionada */
  sortDirection?: 'asc' | 'desc'
  /** Callback que se dispara cuando el usuario cambia el sort */
  onSortChange?: (key: string, direction: 'asc' | 'desc') => void

  timestamps?: boolean

  /**
   * Custom per-row actions to render inside the actions column.
   * Use this to add one or more extra action buttons/menus.
   */
  actions?: (item: TData) => React.ReactNode
}

export interface DataTableFilterOption {
  label: string
  value: string
  color?: string
  icon?: React.ComponentType<{ className?: string }>
}

export interface DataTableFilter {
  key: string
  label: string
  type?: 'select' | 'date-range'
  options?: DataTableFilterOption[]
  value?: string | string[]
  isMulti?: boolean
  dateValue?: DateRange
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onChange?: (value: any) => void
  onDateChange?: (dateRange: DateRange | undefined) => void
}

export interface SortOption {
  value: string
  label: string
}

export type SortDirection = 'asc' | 'desc'

export interface DataTableToolbarProps {
  enableSearch: boolean
  searchKey?: string
  searchValue: string
  onSearchChange?: (value: string) => void
  searchPlaceholder?: string
  filters?: DataTableFilter[]
  onRefresh?: () => void
  churchValue?: number | null
  onChangeChurch?: (id: number | undefined) => void
  onResetFilters?: () => void
  children?: React.ReactNode
  /** Opciones disponibles para ordenar (value + label) */
  sortOptions?: SortOption[]
  /** Clave de sort actualmente seleccionada */
  sortKey?: string
  /** Dirección de sort actualmente seleccionada */
  sortDirection?: SortDirection
  /** Callback que se dispara cuando el usuario cambia el sort */
  onSortChange?: (key: string, direction: SortDirection) => void
}

export interface DataTablePaginationProps<TData extends RowData = RowData> {
  table: Table<TData>
  pagination?: {
    page: number
    pageSize: number
    total: number
    onPageChange: (page: number) => void
    onPageSizeChange: (pageSize: number) => void
  }
}

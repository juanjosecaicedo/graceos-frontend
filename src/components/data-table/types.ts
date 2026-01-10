import React from 'react'
import type { ColumnDef, Table } from '@tanstack/react-table'

export interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[]
  data: TData[]
  searchKey?: string
  searchPlaceholder?: string
  onEdit?: (item: TData) => void
  onDelete?: (id: string | number) => void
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
  enableSearch?: boolean,
  emptyMessage?: string
  showConfirmOnDelete?: boolean
  deleteConfirmTitle?: string
  deleteConfirmDescription?: string
  deleteConfirmButtonText?: string
  deleteCancelButtonText?: string
  onRowClick?: (item: TData) => void
  onSearchChange?: (value: string) => void
  onChangeChurch?: (id: number | undefined) => void
  /**
   * Custom per-row actions to render inside the actions column.
   * Use this to add one or more extra action buttons/menus.
   */
  actions?: (item: TData) => React.ReactNode
}

export interface DataTableFilter {
  key: string
  label: string
  options: { label: string; value: string }[]
  value: string
  onChange: (value: string) => void
}

export interface DataTableToolbarProps {
  enableSearch: boolean,
  searchKey?: string
  searchValue: string
  onSearchChange?: (value: string) => void
  searchPlaceholder?: string
  filters?: DataTableFilter[]
  onRefresh?: () => void
  onChangeChurch?: (id: number | undefined) => void
  children?: React.ReactNode
}

export interface DataTablePaginationProps<TData> {
  table: Table<TData>
  pagination?: {
    page: number
    pageSize: number
    total: number
    onPageChange: (page: number) => void
    onPageSizeChange: (pageSize: number) => void
  }
}

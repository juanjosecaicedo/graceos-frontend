'use client'

import { useMemo } from 'react'
import { DataTable } from '@/components/data-table/data-table'
import { ColumnDef } from '@tanstack/react-table'
import type { LaravelExportColumn } from '@/types/export'

interface ExportPreviewTableProps {
  columns: LaravelExportColumn[]
  data: Record<string, string | null>[]
  total: number
  page: number
  pageSize: number
  loading: boolean
  onPageChange: (page: number) => void
  onPageSizeChange: (pageSize: number) => void
}

export function ExportPreviewTable({
  columns,
  data,
  total,
  page,
  pageSize,
  loading,
  onPageChange,
  onPageSizeChange,
}: ExportPreviewTableProps) {
  const tableColumns = useMemo<ColumnDef<Record<string, string | null>>[]>(
    () =>
      columns.map((col) => ({
        accessorKey: col.key,
        header: col.label,
        cell: ({ row }) => {
          const value = row.getValue<string | null>(col.key)
          if (value === null || value === undefined || value === '') return '-'
          return value
        },
      })),
    [columns]
  )

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium">
          Previsualización (Total: {total} registros)
        </h3>
      </div>
      <DataTable
        columns={tableColumns}
        data={data}
        loading={loading}
        pagination={{ page, pageSize, total, onPageChange, onPageSizeChange }}
        enableSearch={false}
        emptyMessage="No hay datos para mostrar con los filtros seleccionados."
      />
    </div>
  )
}

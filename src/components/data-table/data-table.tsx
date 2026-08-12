'use client'

import { useEffect, useRef, useState } from 'react'
import {
  ChevronDownIcon,
  ChevronUpIcon,
  Edit,
  Trash2
} from 'lucide-react'
import {
  CellContext,
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  HeaderContext,
  useReactTable,
  type ColumnDef,
  type PaginationState,
  type SortingState
} from '@tanstack/react-table'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import { DataTableToolbar } from './data-table-toolbar'
import { DataTablePagination } from './data-table-pagination'
import { DataTableDeleteDialog } from './data-table-delete-dialog'
import type { DataTableProps } from './types'
import DataTableColumnVisibility from "@/components/data-table/data-table-column-visibility";
import { Card, CardContent } from '../ui/card'
import { useTranslation } from '@/context/i18n-context'

export function DataTable<TData, TValue>(
  {
    columns,
    data,
    searchKey,
    searchPlaceholder = 'Buscar...',
    onEdit,
    onDelete,
    onRefresh,
    filters = [],
    loading = false,
    pagination,
    toolbar,
    enableSelection = false,
    enableSorting = true,
    enableColumnVisibility = false,
    enableSearch = true,
    emptyMessage = 'No se encontraron resultados.',
    showConfirmOnDelete = false,
    deleteConfirmTitle = '¿Estás seguro?',
    deleteConfirmDescription = 'Esta acción no se puede deshacer. Esto eliminará permanentemente el registro.',
    deleteConfirmButtonText = 'Eliminar',
    deleteCancelButtonText = 'Cancelar',
    onRowClick,
    onSearchChange,
    onChangeChurch,
    actions,
    sortOptions,
    sortKey,
    sortDirection,
    timestamps = false,
    onSortChange,
  }: DataTableProps<TData, TValue>) {
  "use no memo"
  const [searchValue, setSearchValue] = useState('')
  const [sorting, setSorting] = useState<SortingState>([])
  const [rowSelection, setRowSelection] = useState({})
  const [internalPagination, setInternalPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10
  })
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [pendingDeleteId, setPendingDeleteId] = useState<string | number | null>(null)
  const { t } = useTranslation()

  const handleDeleteClick = (id: string | number) => {
    if (showConfirmOnDelete) {
      setPendingDeleteId(id)
      setDeleteDialogOpen(true)
    } else {
      onDelete?.(String(id))
    }
  }

  const handleConfirmDelete = () => {
    if (pendingDeleteId && onDelete) {
      onDelete(String(pendingDeleteId))
    }
    setDeleteDialogOpen(false)
    setPendingDeleteId(null)
  }

  const handleCancelDelete = () => {
    setDeleteDialogOpen(false)
    setPendingDeleteId(null)
  }

  // Add selection column if enabled
  const tableColumns: ColumnDef<TData, TValue>[] = [
    ...(enableSelection
      ? [
        {
          id: 'select',
          header: ({ table }: HeaderContext<TData, TValue>) => (
            <Checkbox
              checked={
                table.getIsAllPageRowsSelected() ||
                (table.getIsSomePageRowsSelected() && 'indeterminate')
              }
              onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
              aria-label="Seleccionar todo"
            />
          ),
          cell: ({ row }: CellContext<TData, TValue>) => (
            <Checkbox
              checked={row.getIsSelected()}
              onCheckedChange={(value) => row.toggleSelected(!!value)}
              aria-label="Seleccionar fila"
            />
          ),
          size: 28,
          enableSorting: false,
        },
      ]
      : []),
    ...columns,
    ...(Array.isArray(timestamps)
      ? timestamps
      : timestamps
        ? [
          {
            id: "updated_at",
            accessorFn: (row: TData) => {
              const r = row as { attributes?: { updated_at?: string } }
              return r?.attributes?.updated_at ?? null
            },
            header: t('data_table.updated_at'),
            cell: ({ getValue }: CellContext<TData, TValue>) => {
              const value = getValue<string | null>()
              return <span className="text-muted-foreground text-sm">{value ?? '—'}</span>
            },
            enableSorting: false,
          },
          {
            id: 'created_at',
            accessorFn: (row: TData) => {
              const r = row as { attributes?: { created_at?: string } }
              return r?.attributes?.created_at ?? null
            },
            header: t('data_table.created_at'),
            cell: ({ getValue }: CellContext<TData, TValue>) => {
              const value = getValue<string | null>()
              return <span className="text-muted-foreground text-sm">{value ?? '—'}</span>
            },
            enableSorting: false,
          }
        ]
        : []),
  ];

  // Add actions column if edit, delete, or custom actions are provided
  const finalColumns: ColumnDef<TData, TValue>[] = (onEdit || onDelete || actions)
    ? [
      ...tableColumns,
      {
        id: 'actions',
        header: t('data_table.actions'),
        size: 50,
        cell: ({ row }) => (
          <div className="flex justify-end items-center gap-2">
            {actions && (
              <>{actions(row.original)}</>
            )}
            {onEdit && (
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit(row.original)
                }}
                aria-label={t('data_table.edit')}
              >
                <Edit className="h-4 w-4" />
              </Button>
            )}
            {onDelete && (
              <Button
                variant="ghost-destructive"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  const id = (row.original as { id?: string | number }).id
                  if (id) handleDeleteClick(id)
                }}
                aria-label={t('data_table.delete')}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>
        ),
        enableSorting: false
      }
    ]
    : tableColumns

  const [columnVisibility, setColumnVisibility] = useState({})
  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table's API is inherently unmemoizable; opted out via "use no memo" above.
  const table = useReactTable({
    data: data,
    columns: finalColumns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onSortingChange: setSorting,
    onRowSelectionChange: setRowSelection,
    onPaginationChange: setInternalPagination,
    onColumnVisibilityChange: setColumnVisibility,
    enableSortingRemoval: false,
    state: {
      sorting,
      rowSelection,
      columnVisibility,
      pagination: pagination ? { pageIndex: pagination.page - 1, pageSize: pagination.pageSize } : internalPagination
    },
    manualPagination: !!pagination,
    pageCount: pagination ? Math.ceil(pagination.total / pagination.pageSize) : undefined
  })
  const onSearchChangeRef = useRef(onSearchChange)
  onSearchChangeRef.current = onSearchChange

  useEffect(() => {
    if (!onSearchChangeRef.current) return
    const timer = setTimeout(() => onSearchChangeRef.current?.(searchValue), 400)
    return () => clearTimeout(timer)
  }, [searchValue])

  return (
    <Card className="bg-gray-50 p-0 dark:bg-accent">
      <CardContent className="p-1">
        <div className="min-w-0 border rounded-xl bg-white dark:bg-black">
          <DataTableToolbar
            searchKey={searchKey}
            searchValue={searchValue}
            onSearchChange={setSearchValue}
            searchPlaceholder={searchPlaceholder}
            filters={filters}
            onRefresh={onRefresh}
            onChangeChurch={onChangeChurch}
            enableSearch={enableSearch}
            sortOptions={sortOptions}
            sortKey={sortKey}
            sortDirection={sortDirection}
            onSortChange={onSortChange}
          >

            {enableColumnVisibility && (
              <DataTableColumnVisibility
                columns={table.getAllLeafColumns()}
                isAllColumnsVisible={table.getIsAllColumnsVisible()}
                toggleAllColumnsVisibilityHandler={table.getToggleAllColumnsVisibilityHandler()}
              />
            )}

            {toolbar}
          </DataTableToolbar>

          <div className="min-w-0 overflow-x-auto rounded-md border">
            <Table>
              <TableHeader>
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow key={headerGroup.id} className="hover:bg-transparent">
                    {headerGroup.headers.map((header) => {
                      return (
                        <TableHead
                          key={header.id}
                          style={{
                            width: `${header.getSize()}px`,
                            textAlign: header.column.columnDef.id == 'actions' ? 'right' : 'left',
                          }}
                          className="h-11"
                        >
                          {header.isPlaceholder ? null : header.column.getCanSort() && enableSorting ? (
                            <div
                              className={cn(
                                'flex h-full cursor-pointer items-center justify-between gap-2 select-none'
                              )}
                              onClick={header.column.getToggleSortingHandler()}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault()
                                  header.column.getToggleSortingHandler()?.(e)
                                }
                              }}
                              tabIndex={0}
                            >
                              {flexRender(header.column.columnDef.header, header.getContext())}
                              {{
                                asc: <ChevronUpIcon className="shrink-0 opacity-60" size={16} aria-hidden="true" />,
                                desc: <ChevronDownIcon className="shrink-0 opacity-60" size={16} aria-hidden="true" />
                              }[header.column.getIsSorted() as string] ?? null}
                            </div>
                          ) : (
                            flexRender(header.column.columnDef.header, header.getContext())
                          )}
                        </TableHead>
                      )
                    })}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody>
                {loading ? (
                  Array.from({ length: 10 }).map((_, rowIndex) => (
                    <TableRow key={`loading-row-${rowIndex}`}>
                      {finalColumns.map((column, colIndex) => {
                        if (column.id === 'select') {
                          return (
                            <TableCell key={`loading-cell-${rowIndex}-${colIndex}`} className="p-2">
                              <Skeleton className="h-4 w-4 rounded" />
                            </TableCell>
                          )
                        }

                        if (column.id === 'actions') {
                          return (
                            <TableCell key={`loading-cell-${rowIndex}-${colIndex}`} className="p-2">
                              <div className="flex justify-end">
                                <Skeleton className="h-6 w-12" />
                              </div>
                            </TableCell>
                          )
                        }

                        const widths = ['w-full', 'w-[80%]', 'w-[60%]', 'w-[90%]', 'w-[75%]', 'w-[85%]']
                        const widthClass = widths[(rowIndex + colIndex) % widths.length]

                        return (
                          <TableCell key={`loading-cell-${rowIndex}-${colIndex}`} className="p-2">
                            <Skeleton className={`h-6 ${widthClass}`} />
                          </TableCell>
                        )
                      })}
                    </TableRow>
                  ))
                ) : table.getRowModel().rows?.length ? (
                  table.getRowModel().rows.map((row) => (
                    <TableRow
                      key={row.id}
                      data-state={row.getIsSelected() && 'selected'}
                      className={onRowClick ? 'cursor-pointer' : undefined}
                      onClick={() => onRowClick?.(row.original)}
                    >
                      {row.getVisibleCells().map((cell) => (
                        <TableCell key={cell.id} className="p-2">
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={finalColumns.length} className="h-24 text-center">
                      {emptyMessage}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>


          <DataTablePagination
            table={table}
            pagination={pagination}
          />

          <DataTableDeleteDialog
            open={deleteDialogOpen}
            onOpenChange={handleCancelDelete}
            onConfirm={handleConfirmDelete}
            title={deleteConfirmTitle}
            description={deleteConfirmDescription}
            confirmButtonText={deleteConfirmButtonText}
            cancelButtonText={deleteCancelButtonText}
          />
        </div>
      </CardContent>
    </Card>
  )
}

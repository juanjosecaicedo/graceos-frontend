'use client'

import { useId } from 'react'
import {
  ChevronFirstIcon,
  ChevronLastIcon,
  ChevronLeftIcon,
  ChevronRightIcon
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Pagination, PaginationContent, PaginationItem } from '@/components/ui/pagination'
import type { DataTablePaginationProps } from './types'
import { useTranslation } from '@/context/i18n-context'
import type { RowData } from '@tanstack/react-table'

export function DataTablePagination<TData extends RowData = RowData>({
  table,
  pagination
}: DataTablePaginationProps<TData>) {
  const id = useId()
  const { t } = useTranslation()

  // Use external pagination if provided, otherwise use table's internal pagination
  const paginationState = table.state?.pagination ?? table.getState?.()?.pagination
  const currentPage = pagination ? pagination.page : (paginationState?.pageIndex ?? 0) + 1
  const pageSize = pagination ? pagination.pageSize : (paginationState?.pageSize ?? 10)
  const totalRows = pagination ? pagination.total : table.getRowCount()
  const totalPages = Math.ceil(totalRows / pageSize)

  const canPreviousPage = pagination ? currentPage > 1 : table.getCanPreviousPage()
  const canNextPage = pagination ? currentPage < totalPages : table.getCanNextPage()

  const handleFirstPage = () => {
    if (pagination) {
      pagination.onPageChange(1)
    } else {
      table.firstPage()
    }
  }

  const handlePreviousPage = () => {
    if (pagination) {
      pagination.onPageChange(currentPage - 1)
    } else {
      table.previousPage()
    }
  }

  const handleNextPage = () => {
    if (pagination) {
      pagination.onPageChange(currentPage + 1)
    } else {
      table.nextPage()
    }
  }

  const handleLastPage = () => {
    if (pagination) {
      pagination.onPageChange(totalPages)
    } else {
      table.lastPage()
    }
  }

  const handlePageSizeChange = (value: string) => {
    const newPageSize = Number(value)
    if (pagination) {
      pagination.onPageSizeChange(newPageSize)
    } else {
      table.setPageSize(newPageSize)
    }
  }

  const startRow = (currentPage - 1) * pageSize + 1
  const endRow = Math.min(currentPage * pageSize, totalRows)

  return (
    <div className="flex flex-col md:flex-row items-center justify-between gap-2 md:gap-8 p-2">
      <div className="flex items-center gap-3">
        <Label htmlFor={id} className="max-sm:sr-only">
          {t('data_table.row_per_page')}
        </Label>
        <Select
          value={pageSize.toString()}
          onValueChange={handlePageSizeChange}
        >
          <SelectTrigger id={id} className="w-fit whitespace-nowrap">
            <SelectValue placeholder="Seleccionar número de resultados" />
          </SelectTrigger>
          <SelectContent className="[&_*[role=option]]:ps-2 [&_*[role=option]]:pe-8 [&_*[role=option]>span]:inset-s-auto [&_*[role=option]>span]:inset-e-2">
            {[5, 10, 25, 50].map((size) => (
              <SelectItem key={size} value={size.toString()}>
                {size}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="text-muted-foreground flex grow justify-end text-sm whitespace-nowrap">
        <p className="text-muted-foreground text-sm whitespace-nowrap" aria-live="polite">
          <span className="text-foreground">
            {startRow}-{endRow}
          </span>{' '}
          {t('data_table.of')} <span className="text-foreground">{totalRows}</span>
        </p>
      </div>

      <div>
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <Button
                size="icon"
                variant="outline"
                className="disabled:pointer-events-none disabled:opacity-50"
                onClick={handleFirstPage}
                disabled={!canPreviousPage}
                aria-label="Ir a la primera página"
              >
                <ChevronFirstIcon size={16} aria-hidden="true" />
              </Button>
            </PaginationItem>

            <PaginationItem>
              <Button
                size="icon"
                variant="outline"
                className="disabled:pointer-events-none disabled:opacity-50"
                onClick={handlePreviousPage}
                disabled={!canPreviousPage}
                aria-label="Ir a la página anterior"
              >
                <ChevronLeftIcon size={16} aria-hidden="true" />
              </Button>
            </PaginationItem>

            <PaginationItem>
              <Button
                size="icon"
                variant="outline"
                className="disabled:pointer-events-none disabled:opacity-50"
                onClick={handleNextPage}
                disabled={!canNextPage}
                aria-label="Ir a la página siguiente"
              >
                <ChevronRightIcon size={16} aria-hidden="true" />
              </Button>
            </PaginationItem>

            <PaginationItem>
              <Button
                size="icon"
                variant="outline"
                className="disabled:pointer-events-none disabled:opacity-50"
                onClick={handleLastPage}
                disabled={!canNextPage}
                aria-label="Ir a la última página"
              >
                <ChevronLastIcon size={16} aria-hidden="true" />
              </Button>
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>
    </div>
  )
}
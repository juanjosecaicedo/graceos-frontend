'use client'

import { Column, RowData } from "@tanstack/react-table"
import React from "react"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent, 
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu"
import { Columns3 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useTranslation } from "@/context/i18n-context"

function getColumnHeaderTitle<TData extends RowData>(column: Column<TData, unknown>): string | React.ReactNode {
  const header = column.columnDef.header
  if (typeof header === 'string') return header
  if (typeof header === 'number') return String(header)
  if (typeof column.id === 'string' && column.id !== 'actions' && column.id !== 'select') {
    // Capitalize fallback id
    return column.id.charAt(0).toUpperCase() + column.id.slice(1).replace(/_/g, ' ')
  }
  return column.id
}

export default function DataTableColumnVisibility<TData extends RowData>({
  columns,
  isAllColumnsVisible,
  toggleAllColumnsVisibilityHandler,
}: {
  columns: Column<TData, unknown>[]
  isAllColumnsVisible: boolean
  toggleAllColumnsVisibilityHandler: (event: unknown) => void
}) {
  const { t } = useTranslation()

  // Filter out internal columns like select or actions from visibility toggle
  const toggleableColumns = columns.filter((col) => col.id !== 'select' && col.id !== 'actions')

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="h-9 gap-1.5 px-3 text-xs font-medium border-border hover:bg-accent">
          <Columns3 className="size-3.5 text-muted-foreground" />
          <span>{t('data_table.configuration')}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuLabel className="text-xs font-semibold text-muted-foreground px-2 py-1.5">
          {t('data_table.configuration')}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        
        <DropdownMenuCheckboxItem
          className="font-medium text-xs py-1.5"
          checked={isAllColumnsVisible}
          onCheckedChange={toggleAllColumnsVisibilityHandler}
        >
          {t('data_table.toggle_all')}
        </DropdownMenuCheckboxItem>

        <DropdownMenuSeparator />

        <div className="max-h-64 overflow-y-auto pr-1 space-y-0.5 scrollbar-thin">
          {toggleableColumns.map((column) => (
            <DropdownMenuCheckboxItem
              key={column.id}
              className="text-xs py-1.5 capitalize"
              checked={column.getIsVisible()}
              onCheckedChange={(value) => column.toggleVisibility(value)}
            >
              {getColumnHeaderTitle(column)}
            </DropdownMenuCheckboxItem>
          ))}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
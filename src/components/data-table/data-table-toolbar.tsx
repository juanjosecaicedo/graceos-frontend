'use client'

import { Search, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import type { DataTableToolbarProps } from './types'
import ChruchComboboxField from '../Church'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from '@/lib/utils'
import { useState } from 'react'
import { Badge } from '@/components/ui/badge'

export function DataTableToolbar({
  enableSearch = true,
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Buscar...',
  filters = [],
  onRefresh,
  children,
  onChangeChurch
}: DataTableToolbarProps) {
  const [church, setChurch] = useState<number | null>(null);

  const isFiltered = searchValue.length > 0 || filters.some((f) => f.value && f.value !== "all" && f.value !== "") || church;

  const handleReset = () => {
    onSearchChange?.("");
    filters.forEach((f) => {
      const hasAll = f.options.some(opt => opt.value === 'all');
      f.onChange(hasAll ? 'all' : '');
    });
    setChurch(null);
    onChangeChurch?.(undefined);
  };

  const hasFilters = filters.length > 0 || onChangeChurch;

  return (
    <div className={cn("flex items-center justify-between ", hasFilters && "bg-gray-50 px-2 py-4 rounded-lg")}>
      <div className="flex flex-1 items-center space-x-2">
        {hasFilters && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" title="Filtros" size="icon" className={cn("relative", isFiltered && "text-red-500")}>
                <svg xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="lucide lucide-funnel-icon lucide-funnel">
                  <path d="M10 20a1 1 0 0 0 .553.895l2 1A1 1 0 0 0 14 21v-7a2 2 0 0 1 .517-1.341L21.74 4.67A1 1 0 0 0 21 3H3a1 1 0 0 0-.742 1.67l7.225 7.989A2 2 0 0 1 10 14z" />
                </svg>
                {isFiltered && (
                  <Badge variant="destructive" className='absolute top-0 right-0 h-2 w-2 px-0'></Badge>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-96 bg-gray-50" align="start">
              <DropdownMenuLabel>Filtrar por</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <div className="p-2 flex flex-col gap-3">
                {filters.map((filter) => (
                  <Label
                    key={filter.key}
                    className="text-sm font-medium"
                  >{filter.label}:
                    <Select
                      key={filter.key}
                      value={filter.value}
                      onValueChange={filter.onChange}
                    >
                      <SelectTrigger className="w-full mt-1">
                        <SelectValue placeholder={filter.label} />
                      </SelectTrigger>
                      <SelectContent>
                        {filter.options.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </Label>
                ))}

                {onChangeChurch && (
                  <ChruchComboboxField
                    type="openField"
                    value={church}
                    onChange={(value) => {
                      onChangeChurch(value)
                      setChurch(value)
                    }}
                    placeholder="Seleccionar iglesia"
                    emptyMessage="No hay iglesias"
                    name="church"
                    inChurch
                    enabledClearButton={false}
                    className="w-full"
                  />
                )}
              </div>
            </DropdownMenuContent>
          </DropdownMenu>
        )}

        {(enableSearch && onSearchChange) && (
          <div className="relative">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder={searchPlaceholder}
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
              className="pl-8 w-[250px]"
            />
          </div>
        )}

        {onRefresh && (
          <Button
            variant="outline"
            size="icon"
            onClick={onRefresh}
          >
            <RefreshCw className="h-4 w-4" />
          </Button>
        )}

        {isFiltered && (
          <Button
            variant="ghost"
            onClick={handleReset}
            className="text-red-500 hover:text-red-700 hover:bg-red-50"
            title="Limpiar filtros"
            size="icon"
          >
            <svg xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4">
              <path d="m16 22-1-4" />
              <path d="M19 14a1 1 0 0 0 1-1v-1a2 2 0 0 0-2-2h-3a1 1 0 0 1-1-1V4a2 2 0 0 0-4 0v5a1 1 0 0 1-1 1H6a2 2 0 0 0-2 2v1a1 1 0 0 0 1 1" />
              <path d="M19 14H5l-1.973 6.767A1 1 0 0 0 4 22h16a1 1 0 0 0 .973-1.233z" />
              <path d="m8 22 1-4" />
            </svg>
          </Button>
        )}
      </div>

      <div className="flex items-center space-x-2">
        {children}
      </div>
    </div>
  )
}
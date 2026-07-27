'use client'

import { Search, RefreshCw, X } from 'lucide-react'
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
import { useChurchesFromField } from '@/modules/churches/hooks/useChurchesQueries'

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
  const { data: dataChurches } = useChurchesFromField()
  const [church, setChurch] = useState<number | null>(null);

  const isFiltered = !!searchValue || filters.some((f) => f.value && f.value !== "all" && f.value !== "") || !!church;

  const handleReset = () => {
    onSearchChange?.("");
    filters.forEach((f) => {
      const hasAll = f.options.some(opt => opt.value === 'all');
      f.onChange(hasAll ? 'all' : '');
    });
    setChurch(null);
    onChangeChurch?.(undefined);
  };

  const hasFilters = filters.length > 0 || !!onChangeChurch;
  return (
    <div className={cn("flex items-center justify-between flex-wrap gap-y-2", hasFilters && "bg-gray-50 px-2 py-4 rounded-lg dark:bg-neutral-900 dark:border")}>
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

        {filters.filter((filter) => filter.value && filter.value !== 'all' && filter.value !== "").map((filter) => (
          <Badge
            key={filter.key}
            variant="secondary"
            className="rounded-sm px-1 font-normal"
          >
            {filter.label}: {filter.options.find((option) => option.value === filter.value)?.label}
            <X
              className="ml-1 h-3 w-3 cursor-pointer text-muted-foreground hover:text-foreground"
              onClick={() => {
                const hasAll = filter.options.some(opt => opt.value === 'all');
                filter.onChange(hasAll ? 'all' : '');
              }}
            />
          </Badge>
        ))}

        {church && (
          <Badge
            variant="secondary"
            className="rounded-sm px-1 font-normal"
          >
            Iglesia: {dataChurches?.data?.find((c) => Number(c.id) === church)?.attributes.name}
            <X
              className="ml-1 h-3 w-3 cursor-pointer text-muted-foreground hover:text-foreground"
              onClick={() => {
                setChurch(null);
                onChangeChurch?.(undefined);
              }}
            />
          </Badge>
        )}

        {isFiltered && (
          <Button
            variant="ghost"
            onClick={handleReset}
            className="h-8 px-2 lg:px-3"
          >
            Limpiar
            <X className="ml-2 h-4 w-4" />
          </Button>
        )}
      </div>

      <div className="flex items-center space-x-2">
        {children}
      </div>
    </div>
  )
}
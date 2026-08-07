'use client'

import { Search, RefreshCw, X, ArrowUpDown, FilterIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import type { DataTableToolbarProps, SortDirection } from './types'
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
import { useTranslation } from '@/context/i18n-context'

export function DataTableToolbar({
  enableSearch = true,
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Buscar...',
  filters = [],
  onRefresh,
  children,
  onChangeChurch,
  sortOptions,
  sortKey: sortKeyProp,
  sortDirection: sortDirectionProp,
  onSortChange,
}: DataTableToolbarProps) {
  const { data: dataChurches } = useChurchesFromField()
  const [church, setChurch] = useState<number | null>(null);
  const [sortKey, setSortKey] = useState<string>(sortKeyProp ?? '');
  const [sortDirection, setSortDirection] = useState<SortDirection>(sortDirectionProp ?? 'asc');
  const { t } = useTranslation()

  const hasSortOptions = !!sortOptions && sortOptions.length > 0;

  const isFiltered = !!searchValue || filters.some((f) => f.value && f.value !== "all" && f.value !== "") || !!church || (hasSortOptions && !!sortKey);

  const handleReset = () => {
    onSearchChange?.("");
    filters.forEach((f) => {
      const hasAll = f.options.some(opt => opt.value === 'all');
      f.onChange(hasAll ? 'all' : '');
    });
    setChurch(null);
    onChangeChurch?.(undefined);
    if (hasSortOptions) {
      setSortKey('');
      setSortDirection('asc');
      onSortChange?.('', 'asc');
    }
  };

  const handleSortKeyChange = (value: string) => {
    setSortKey(value);
    onSortChange?.(value, sortDirection);
  };

  const handleSortDirectionChange = (value: SortDirection) => {
    setSortDirection(value);
    if (sortKey) {
      onSortChange?.(sortKey, value);
    }
  };

  const hasFilters = filters.length > 0 || !!onChangeChurch || hasSortOptions;
  return (
    <div className={cn("flex items-center justify-between flex-wrap gap-y-2 px-2 py-4", hasFilters && "rounded-lg")}>
      <div className="flex flex-1 items-center space-x-2">
        {hasFilters && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" title="Filtros" size="icon" className={cn("relative", isFiltered && "text-red-500")}>
                <FilterIcon size={16} />
                {isFiltered && (
                  <Badge variant="destructive" className='absolute top-0 right-0 h-2 w-2 px-0'></Badge>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-96 dark:bg-accent" align="start">
              <DropdownMenuLabel className="flex items-center gap-2">
                <FilterIcon size={16} />
                <span>{t('data_table.filter_by')}</span>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <div className="p-2 flex flex-col gap-3">
                {filters.map((filter) => (
                  <Label
                    key={filter.key}
                    className="text-sm font-medium"
                  >
                    <span className="text-nowrap md:min-w-30">{filter.label}:</span>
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
                  <Label className="text-sm font-medium">
                    <span className="text-nowrap md:min-w-30">{t('data_table.church')}:</span>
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
                      className="w-57"
                    />
                  </Label>
                )}

                {hasSortOptions && (
                  <>
                    <Label className="text-sm font-medium">
                      <span className="text-nowrap md:min-w-30">{t('data_table.sort_by')}:</span>
                      <Select value={sortKey} onValueChange={handleSortKeyChange}>
                        <SelectTrigger className="w-full mt-1">
                          <SelectValue placeholder="Seleccionar campo" />
                        </SelectTrigger>
                        <SelectContent>
                          {sortOptions!.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </Label>

                    <Label className="text-sm font-medium">
                      <span className="text-nowrap md:min-w-30">{t('data_table.direction')}:</span>
                      <Select
                        value={sortDirection}
                        onValueChange={(v) => handleSortDirectionChange(v as SortDirection)}
                      >
                        <SelectTrigger className="w-full mt-1">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="asc">{t('data_table.ascending')} ↑</SelectItem>
                          <SelectItem value="desc">{t('data_table.descending')} ↓</SelectItem>
                        </SelectContent>
                      </Select>
                    </Label>
                  </>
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
              className="pl-8 w-full md:w-[250px]"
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
            {t('data_table.church')}: {dataChurches?.data?.find((c) => Number(c.id) === church)?.attributes.name}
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
            {t('data_table.clean')}
            <X className="ml-2 h-4 w-4" />
          </Button>
        )}
      </div>

      <div className="flex flex-wrap gap-y-2 md:gap-x-2 items-center mt-2 md:mt-0">
        {children}
      </div>
    </div>
  )
}
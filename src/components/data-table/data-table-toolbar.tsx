"use client";

import { useState } from "react";
import { Search, RefreshCw, X, Filter, RotateCcw } from "lucide-react";
import { format } from "date-fns";
import { es, enUS } from "date-fns/locale";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MultiSelectCombobox } from "@/components/ui/multi-select-combobox";
import { DatePickerWithRange } from "@/components/ui/date-range-picker";
import type {
  DataTableToolbarProps,
  SortDirection,
  DataTableFilter,
} from "./types";
import ChruchComboboxField from "../church-field";
import { useScopedChurchFilter } from "@/modules/church-scope/hooks/useScopedChurchFilter";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { useChurchesFromField } from "@/modules/churches/hooks/useChurchesQueries";
import { useTranslation } from "@/context/i18n-context";

function getSelectedMultiValues(filter: DataTableFilter): string[] {
  if (Array.isArray(filter.value)) {
    return filter.value.map(String);
  }
  if (typeof filter.value === "string" && filter.value.trim().length > 0) {
    return filter.value
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
}

function isFilterActive(filter: DataTableFilter): boolean {
  if (filter.type === "date-range") {
    return Boolean(filter.dateValue?.from);
  }
  if (filter.isMulti) {
    return getSelectedMultiValues(filter).length > 0;
  }
  return (
    filter.value !== undefined &&
    filter.value !== null &&
    filter.value !== "all" &&
    filter.value !== "" &&
    filter.value !== "ALL"
  );
}

export function DataTableToolbar({
  enableSearch = true,
  searchValue,
  onSearchChange,
  searchPlaceholder = "Buscar...",
  filters = [],
  onRefresh,
  children,
  churchValue: churchValueProp,
  onChangeChurch: onChangeChurchProp,
  onResetFilters,
  sortOptions,
  sortKey: sortKeyProp,
  sortDirection: sortDirectionProp,
  onSortChange,
}: DataTableToolbarProps) {
  const { data: dataChurches } = useChurchesFromField();
  const { churchValue, onChangeChurch } = useScopedChurchFilter(churchValueProp, onChangeChurchProp);
  const [internalChurch, setInternalChurch] = useState<number | null>(null);
  const [internalSortKey, setInternalSortKey] = useState<string>(sortKeyProp ?? "");
  const [internalSortDirection, setInternalSortDirection] = useState<SortDirection>(
    sortDirectionProp ?? "asc",
  );
  const church = churchValue !== undefined ? churchValue : internalChurch;
  const sortKey = sortKeyProp !== undefined ? sortKeyProp : internalSortKey;
  const sortDirection =
    sortDirectionProp !== undefined ? sortDirectionProp : internalSortDirection;
  const [isRefreshing, setIsRefreshing] = useState(false);
  const { t, locale } = useTranslation();

  const dateLocale = locale === "es" ? es : enUS;

  const hasSortOptions = Boolean(sortOptions && sortOptions.length > 0);

  const activeFilters = filters.filter(isFilterActive);

  const activeMultiCount = filters.reduce((acc, f) => {
    if (f.type === "date-range") {
      return acc + (isFilterActive(f) ? 1 : 0);
    }
    if (f.isMulti) {
      return acc + getSelectedMultiValues(f).length;
    }
    return acc + (isFilterActive(f) ? 1 : 0);
  }, 0);

  const activeFiltersCount =
    (searchValue ? 1 : 0) +
    activeMultiCount +
    (church ? 1 : 0) +
    (hasSortOptions && sortKey ? 1 : 0);

  const isFiltered = activeFiltersCount > 0;

  const handleReset = () => {
    onSearchChange?.("");
    if (onResetFilters) {
      onResetFilters();
      return;
    }
    filters.forEach((f) => {
      if (f.type === "date-range") {
        f.onDateChange?.(undefined);
      } else if (f.isMulti) {
        f.onChange?.([]);
      } else {
        const options = f.options ?? [];
        const defaultOpt =
          options.find(
            (opt) =>
              opt.value === "all" ||
              opt.value === "" ||
              opt.value === "ALL" ||
              opt.value === "todos",
          ) ?? options[0];
        f.onChange?.(defaultOpt ? defaultOpt.value : "");
      }
    });
    setInternalChurch(null);
    onChangeChurch?.(undefined);
    if (hasSortOptions) {
      setInternalSortKey("");
      setInternalSortDirection("asc");
      onSortChange?.("", "asc");
    }
  };

  const handleSortKeyChange = (value: string) => {
    setInternalSortKey(value);
    onSortChange?.(value, sortDirection);
  };

  const handleSortDirectionChange = (value: SortDirection) => {
    setInternalSortDirection(value);
    if (sortKey) {
      onSortChange?.(sortKey, value);
    }
  };

  const handleRefreshClick = () => {
    if (!onRefresh) return;
    setIsRefreshing(true);
    onRefresh();
    setTimeout(() => setIsRefreshing(false), 600);
  };

  const hasFilters =
    filters.length > 0 || Boolean(onChangeChurch) || hasSortOptions;

  return (
    <div className="flex flex-col gap-3 p-3 sm:p-4 border-b border-border bg-card/60 rounded-t-xl">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        {/* Left Section: Search, Filters, Refresh */}
        <div className="flex flex-wrap items-center gap-2 flex-1 min-w-0">
          {enableSearch && onSearchChange && (
            <div className="relative flex items-center flex-1 sm:flex-initial min-w-[200px] max-w-sm">
              <Search className="absolute left-2.5 size-4 text-muted-foreground pointer-events-none" />
              <Input
                placeholder={
                  searchPlaceholder || t("data_table.search_placeholder")
                }
                value={searchValue}
                onChange={(e) => onSearchChange(e.target.value)}
                className="pl-8 pr-8 h-9 text-xs sm:text-sm bg-background/80 focus-visible:bg-background transition-colors"
              />
              {searchValue && (
                <button
                  type="button"
                  onClick={() => onSearchChange("")}
                  className="absolute right-2.5 text-muted-foreground hover:text-foreground transition-colors p-0.5 rounded-sm"
                  aria-label="Limpiar búsqueda"
                >
                  <X className="size-3.5" />
                </button>
              )}
            </div>
          )}

          {hasFilters && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className={cn(
                    "h-9 gap-1.5 px-3 text-xs font-medium border-border transition-colors",
                    isFiltered && "border-primary/50 bg-primary/5 text-primary",
                  )}
                >
                  <Filter className="size-3.5" />
                  <span>{t("data_table.filter_by")}</span>
                  {activeFiltersCount > 0 && (
                    <Badge
                      variant="default"
                      className="size-4.5 rounded-full p-0 flex items-center justify-center text-[10px] font-bold bg-primary text-primary-foreground ml-0.5"
                    >
                      {activeFiltersCount}
                    </Badge>
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                className="w-80 md:w-96 p-3 shadow-lg"
                align="start"
              >
                <div className="flex items-center justify-between pb-2">
                  <DropdownMenuLabel className="p-0 text-xs font-semibold flex items-center gap-1.5 text-foreground">
                    <Filter className="size-3.5 text-primary" />
                    <span>{t("data_table.filter_by")}</span>
                  </DropdownMenuLabel>

                  {isFiltered && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleReset}
                      className="h-7 text-xs px-2 text-muted-foreground hover:text-destructive gap-1"
                    >
                      <RotateCcw className="size-3" />
                      <span>{t("data_table.clean")}</span>
                    </Button>
                  )}
                </div>
                <DropdownMenuSeparator className="mb-3" />

                <div className="flex flex-col gap-3 max-h-[70vh] overflow-y-auto pr-1">
                  {filters.map((filter) => (
                    <div key={filter.key} className="space-y-1.5">
                      <Label className="text-xs font-medium text-muted-foreground">
                        {filter.label}
                      </Label>
                      {filter.type === "date-range" ? (
                        <DatePickerWithRange
                          date={filter.dateValue}
                          setDate={(newDate) => filter.onDateChange?.(newDate)}
                        />
                      ) : filter.isMulti ? (
                        <MultiSelectCombobox
                          options={filter.options ?? []}
                          selected={getSelectedMultiValues(filter)}
                          onChange={(selectedValues) =>
                            filter.onChange?.(selectedValues)
                          }
                          placeholder={`Seleccionar ${filter.label.toLowerCase()}...`}
                          emptyMessage={t("data_table.no_results")}
                          className="w-full"
                        />
                      ) : (
                        <Select
                          value={String(filter.value ?? "")}
                          onValueChange={(val) => filter.onChange?.(val)}
                        >
                          <SelectTrigger className="w-full h-8 text-xs bg-background">
                            <SelectValue placeholder={filter.label} />
                          </SelectTrigger>
                          <SelectContent>
                            {(filter.options ?? []).map((option) => (
                              <SelectItem
                                key={option.value}
                                value={option.value}
                                className="text-xs"
                              >
                                {option.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    </div>
                  ))}

                  {onChangeChurch && (
                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium text-muted-foreground">
                        {t("data_table.church")}
                      </Label>
                      <ChruchComboboxField
                        type="openField"
                        value={church}
                        onChange={(value) => {
                          onChangeChurch(value);
                          setInternalChurch(value ?? null);
                        }}
                        placeholder="Seleccionar iglesia"
                        emptyMessage="No hay iglesias"
                        inChurch
                        enabledClearButton={false}
                        className="w-full h-8 text-xs"
                      />
                    </div>
                  )}

                  {hasSortOptions && (
                    <div className="grid grid-cols-2 gap-2 pt-1 border-t border-border">
                      <div className="space-y-1.5">
                        <Label className="text-xs font-medium text-muted-foreground">
                          {t("data_table.sort_by")}
                        </Label>
                        <Select
                          value={sortKey}
                          onValueChange={handleSortKeyChange}
                        >
                          <SelectTrigger className="w-full h-8 text-xs bg-background">
                            <SelectValue placeholder="Seleccionar..." />
                          </SelectTrigger>
                          <SelectContent>
                            {sortOptions!.map((option) => (
                              <SelectItem
                                key={option.value}
                                value={option.value}
                                className="text-xs"
                              >
                                {option.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-1.5">
                        <Label className="text-xs font-medium text-muted-foreground">
                          {t("data_table.direction")}
                        </Label>
                        <Select
                          value={sortDirection}
                          onValueChange={(v) =>
                            handleSortDirectionChange(v as SortDirection)
                          }
                        >
                          <SelectTrigger className="w-full h-8 text-xs bg-background">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="asc" className="text-xs">
                              {t("data_table.ascending")} ↑
                            </SelectItem>
                            <SelectItem value="desc" className="text-xs">
                              {t("data_table.descending")} ↓
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  )}
                </div>
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          {isFiltered && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleReset}
              className="h-9 gap-1.5 px-2.5 text-xs text-muted-foreground hover:text-destructive"
            >
              <RotateCcw className="size-3.5" />
              <span>{t("data_table.clean")}</span>
            </Button>
          )}

          {onRefresh && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleRefreshClick}
              title={t("data_table.refresh")}
              className="size-9 p-0 border-border"
            >
              <RefreshCw
                className={cn(
                  "size-3.5 text-muted-foreground transition-transform",
                  isRefreshing && "animate-spin text-primary",
                )}
              />
            </Button>
          )}
        </div>

        {/* Right Section: Custom Actions & Column Visibility */}
        <div className="flex items-center gap-2 shrink-0 ml-auto">
          {children}
        </div>
      </div>

      {/* Active Filter Chips / Badges Row */}
      {isFiltered && (
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="text-[11px] font-medium text-muted-foreground mr-1">
            {t("data_table.active_filters")}:
          </span>

          {searchValue && (
            <Badge
              variant="secondary"
              className="h-6 text-[11px] gap-1 px-2 font-normal border border-border bg-muted/60"
            >
              <span className="text-muted-foreground">Búsqueda:</span>
              <span className="font-medium text-foreground">
                &quot;{searchValue}&quot;
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onSearchChange?.("");
                }}
                className="ml-0.5 inline-flex items-center justify-center rounded-xs p-0.5 hover:bg-muted-foreground/20 text-muted-foreground hover:text-foreground transition-colors"
                aria-label="Quitar filtro de búsqueda"
              >
                <X className="size-3" />
              </button>
            </Badge>
          )}

          {activeFilters.map((filter) => {
            if (filter.type === "date-range") {
              if (!filter.dateValue?.from) return null;
              const fromStr = format(filter.dateValue.from, "LLL dd, y", {
                locale: dateLocale,
              });
              const toStr = filter.dateValue.to
                ? format(filter.dateValue.to, "LLL dd, y", {
                    locale: dateLocale,
                  })
                : "";
              const labelText = toStr ? `${fromStr} - ${toStr}` : fromStr;

              return (
                <Badge
                  key={filter.key}
                  variant="secondary"
                  className="h-6 text-[11px] gap-1 px-2 font-normal border border-border bg-muted/60"
                >
                  <span className="text-muted-foreground">{filter.label}:</span>
                  <span className="font-medium text-foreground">
                    {labelText}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      filter.onDateChange?.(undefined);
                    }}
                    className="ml-0.5 inline-flex items-center justify-center rounded-xs p-0.5 hover:bg-muted-foreground/20 text-muted-foreground hover:text-foreground transition-colors"
                    aria-label={`Quitar filtro ${filter.label}`}
                  >
                    <X className="size-3" />
                  </button>
                </Badge>
              );
            }

            if (filter.isMulti) {
              const selectedValues = getSelectedMultiValues(filter);
              const options = filter.options ?? [];
              return selectedValues.map((val) => {
                const activeOption = options.find(
                  (option) => option.value === val,
                ) || { label: val };
                return (
                  <Badge
                    key={`${filter.key}-${val}`}
                    variant="secondary"
                    className="h-6 text-[11px] gap-1 px-2 font-normal border border-border bg-muted/60"
                  >
                    <span className="text-muted-foreground">
                      {filter.label}:
                    </span>
                    <span className="font-medium text-foreground">
                      {activeOption.label}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        const remaining = selectedValues.filter(
                          (v) => v !== val,
                        );
                        filter.onChange?.(remaining);
                      }}
                      className="ml-0.5 inline-flex items-center justify-center rounded-xs p-0.5 hover:bg-muted-foreground/20 text-muted-foreground hover:text-foreground transition-colors"
                      aria-label={`Quitar ${activeOption.label}`}
                    >
                      <X className="size-3" />
                    </button>
                  </Badge>
                );
              });
            }

            const options = filter.options ?? [];
            const activeOption = options.find(
              (option) => option.value === filter.value,
            ) || { label: String(filter.value) };
            const defaultOpt =
              options.find(
                (opt) =>
                  opt.value === "all" ||
                  opt.value === "" ||
                  opt.value === "ALL" ||
                  opt.value === "todos",
              ) ?? options[0];

            return (
              <Badge
                key={filter.key}
                variant="secondary"
                className="h-6 text-[11px] gap-1 px-2 font-normal border border-border bg-muted/60"
              >
                <span className="text-muted-foreground">{filter.label}:</span>
                <span className="font-medium text-foreground">
                  {activeOption.label}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    filter.onChange?.(defaultOpt ? defaultOpt.value : "");
                  }}
                  className="ml-0.5 inline-flex items-center justify-center rounded-xs p-0.5 hover:bg-muted-foreground/20 text-muted-foreground hover:text-foreground transition-colors"
                  aria-label={`Quitar filtro ${filter.label}`}
                >
                  <X className="size-3" />
                </button>
              </Badge>
            );
          })}

          {church && (
            <Badge
              variant="secondary"
              className="h-6 text-[11px] gap-1 px-2 font-normal border border-border bg-muted/60"
            >
              <span className="text-muted-foreground">
                {t("data_table.church")}:
              </span>
              <span className="font-medium text-foreground">
                {
                  dataChurches?.data?.find((c) => Number(c.id) === church)
                    ?.attributes.name
                }
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setInternalChurch(null);
                  onChangeChurch?.(undefined);
                }}
                className="ml-0.5 inline-flex items-center justify-center rounded-xs p-0.5 hover:bg-muted-foreground/20 text-muted-foreground hover:text-foreground transition-colors"
                aria-label="Quitar filtro de iglesia"
              >
                <X className="size-3" />
              </button>
            </Badge>
          )}

          <Button
            variant="ghost"
            size="sm"
            onClick={handleReset}
            className="h-6 px-2 text-[11px] text-muted-foreground hover:text-destructive gap-1"
          >
            <span>{t("data_table.clean")}</span>
            <X className="size-3" />
          </Button>
        </div>
      )}
    </div>
  );
}

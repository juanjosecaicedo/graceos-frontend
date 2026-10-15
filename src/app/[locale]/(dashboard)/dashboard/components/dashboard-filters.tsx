"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DatePickerWithRange } from "@/components/ui/date-range-picker";
import ChruchComboboxField from "@/components/church-field";
import { useChurch } from "@/modules/churches/hooks/useChurchesQueries";
import { useTranslation } from "@/context/i18n-context";
import { DateRange } from "react-day-picker";
import { format } from "date-fns";
import { es, enUS } from "date-fns/locale";
import {
  Calendar,
  Church as ChurchIcon,
  ChevronDown,
  RotateCcw,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "cn";

export interface DashboardFiltersProps {
  church: number | string | undefined;
  onChurchChange: (church: number | string | undefined) => void;
  dateRange: DateRange | undefined;
  onDateRangeChange: (dateRange: DateRange | undefined) => void;
  selectedYear: string;
  onYearChange: (year: string) => void;
  loading?: boolean;
}

export function DashboardFilters({
  church,
  onChurchChange,
  dateRange,
  onDateRangeChange,
  selectedYear,
  onYearChange,
  loading = false,
}: DashboardFiltersProps) {
  const { t, locale } = useTranslation();
  const [open, setOpen] = useState(false);

  const [currentYear, setCurrentYear] = useState<string>("2026");
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCurrentYear(new Date().getFullYear().toString());
  }, []);

  const availableYears = useMemo(() => {
    const baseYear = parseInt(currentYear, 10) || 2026;
    return Array.from({ length: 5 }, (_, i) => baseYear - i);
  }, [currentYear]);
  const dateLocale = locale === "es" ? es : enUS;

  const churchId =
    church && church !== "all" && !isNaN(Number(church))
      ? Number(church)
      : undefined;

  const { data: churchData } = useChurch(churchId, {
    enabled: !!churchId,
  });

  const churchName = churchData?.data?.attributes?.name;

  const hasChurch = Boolean(church && church !== "all");
  const hasDateRange = Boolean(dateRange?.from);
  const hasCustomYear = Boolean(selectedYear && selectedYear !== currentYear);

  const activeFilterCount =
    (hasChurch ? 1 : 0) +
    (hasDateRange ? 1 : 0) +
    (hasCustomYear && !hasDateRange ? 1 : 0);

  const isFiltered = activeFilterCount > 0;

  const dateRangeLabel = useMemo(() => {
    if (!dateRange?.from) return null;
    if (!dateRange.to) {
      return format(dateRange.from, "d MMM yyyy", { locale: dateLocale });
    }
    return `${format(dateRange.from, "d MMM", { locale: dateLocale })} - ${format(
      dateRange.to,
      "d MMM yyyy",
      { locale: dateLocale },
    )}`;
  }, [dateRange, dateLocale]);

  const handleClearAll = () => {
    onChurchChange(undefined);
    onDateRangeChange(undefined);
    onYearChange(currentYear);
  };

  const handleYearChange = (year: string) => {
    onYearChange(year);
    if (dateRange) {
      onDateRangeChange(undefined);
    }
  };

  return (
    <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between bg-card/60 p-2.5 sm:px-4 rounded-xl border border-border/60 shadow-xs">
      {/* Left side: Dropdown Trigger + Active Chips */}
      <div className="flex flex-wrap items-center gap-2">
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className={cn(
                "h-8 sm:h-9 gap-2 font-medium transition-all shadow-xs rounded-lg",
                isFiltered
                  ? "border-primary/40 bg-primary/5 text-primary hover:bg-primary/10 hover:border-primary/60"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <SlidersHorizontal className="size-3.5 shrink-0 text-primary" />
              <span className="text-xs sm:text-sm">
                {t("dashboard.filters.button")}
              </span>

              {isFiltered && (
                <Badge
                  variant="secondary"
                  className="size-5 rounded-full p-0 flex items-center justify-center text-[10px] font-semibold bg-primary text-primary-foreground"
                >
                  {activeFilterCount}
                </Badge>
              )}

              <ChevronDown
                className={cn(
                  "size-3.5 transition-transform duration-200 opacity-60",
                  open && "rotate-180",
                )}
              />
            </Button>
          </PopoverTrigger>

          <PopoverContent
            className="w-[calc(100vw-2rem)] sm:w-[420px] p-0 shadow-lg rounded-xl border-border/80"
            align="start"
            sideOffset={8}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b bg-muted/20">
              <div className="flex items-center gap-2">
                <div className="flex size-7 items-center justify-center rounded-md bg-primary/10 text-primary">
                  <SlidersHorizontal className="size-3.5" />
                </div>
                <div>
                  <h4 className="text-xs font-semibold tracking-tight">
                    {t("dashboard.filters.title")}
                  </h4>
                  <p className="text-[11px] text-muted-foreground line-clamp-1">
                    {t("dashboard.filters.description")}
                  </p>
                </div>
              </div>

              {isFiltered && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleClearAll}
                  className="h-7 px-2 text-[11px] text-muted-foreground hover:text-destructive"
                >
                  <RotateCcw className="size-3 mr-1" />
                  {t("dashboard.filters.clear")}
                </Button>
              )}
            </div>

            {/* Filter Fields */}
            <div className="flex flex-col gap-4 p-4">
              {/* Church Field */}
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium text-foreground">
                    {t("dashboard.filters.church")}
                  </label>
                  {hasChurch && (
                    <button
                      type="button"
                      onClick={() => onChurchChange(undefined)}
                      className="text-[11px] text-muted-foreground hover:text-destructive transition-colors"
                    >
                      {t("dashboard.filters.clear")}
                    </button>
                  )}
                </div>
                <div className="flex flex-col gap-2 [&_[role=combobox]]:w-full [&_[role=combobox]]:justify-between [&_[data-slot=select-trigger]]:w-full">
                  <ChruchComboboxField
                    type="openField"
                    placeholder={t("dashboard.filters.church")}
                    value={church as number}
                    onChange={onChurchChange}
                    className="w-full h-9 bg-background"
                    enabledClearButton={false}
                    filterByType={true}
                  />
                </div>
              </div>

              {/* Year Field */}
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium text-foreground">
                    {t("dashboard.filters.year")}
                  </label>
                  {hasCustomYear && (
                    <button
                      type="button"
                      onClick={() => handleYearChange(currentYear)}
                      className="text-[11px] text-muted-foreground hover:text-destructive transition-colors"
                    >
                      {currentYear} ({t("dashboard.filters.current_year")})
                    </button>
                  )}
                </div>
                <Select value={selectedYear} onValueChange={handleYearChange}>
                  <SelectTrigger className="h-9 bg-background w-full">
                    <SelectValue
                      placeholder={t("dashboard.filters.select_year")}
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {availableYears.map((y) => (
                      <SelectItem key={y} value={y.toString()}>
                        {y}{" "}
                        {y.toString() === currentYear
                          ? `(${t("dashboard.filters.current_year")})`
                          : ""}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Date Range Field */}
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium text-foreground">
                    {t("dashboard.filters.date_range")}
                  </label>
                  {hasDateRange && (
                    <button
                      type="button"
                      onClick={() => onDateRangeChange(undefined)}
                      className="text-[11px] text-muted-foreground hover:text-destructive transition-colors"
                    >
                      {t("dashboard.filters.clear")}
                    </button>
                  )}
                </div>
                <DatePickerWithRange
                  date={dateRange}
                  setDate={onDateRangeChange}
                  className="w-full"
                />
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between px-4 py-3 border-t bg-muted/20">
              <span className="text-xs text-muted-foreground">
                {isFiltered
                  ? activeFilterCount === 1
                    ? t("dashboard.filters.active_count", { count: 1 })
                    : t("dashboard.filters.active_count_plural", {
                        count: activeFilterCount,
                      })
                  : t("dashboard.filters.all_time")}
              </span>
              <Button
                size="sm"
                onClick={() => setOpen(false)}
                className="h-8 px-4 text-xs font-medium"
              >
                {t("dashboard.filters.apply")}
              </Button>
            </div>
          </PopoverContent>
        </Popover>

        {/* Active Chips */}
        {hasChurch && (
          <Badge
            variant="secondary"
            className="h-8 gap-1.5 pl-2.5 pr-1.5 py-0 rounded-lg text-xs font-medium bg-muted/70 hover:bg-muted border border-border/60 transition-colors"
          >
            <ChurchIcon className="size-3 text-primary shrink-0" />
            <span className="max-w-[140px] sm:max-w-[200px] truncate">
              {churchName || t("dashboard.filters.church")}
            </span>
            <button
              type="button"
              onClick={() => onChurchChange(undefined)}
              className="size-5 rounded-md inline-flex items-center justify-center hover:bg-background/80 hover:text-foreground text-muted-foreground transition-colors ml-0.5"
              aria-label={t("dashboard.filters.clear")}
            >
              <X className="size-3" />
            </button>
          </Badge>
        )}

        {hasDateRange && dateRangeLabel && (
          <Badge
            variant="secondary"
            className="h-8 gap-1.5 pl-2.5 pr-1.5 py-0 rounded-lg text-xs font-medium bg-muted/70 hover:bg-muted border border-border/60 transition-colors"
          >
            <Calendar className="size-3 text-primary shrink-0" />
            <span className="max-w-[200px] truncate">{dateRangeLabel}</span>
            <button
              type="button"
              onClick={() => onDateRangeChange(undefined)}
              className="size-5 rounded-md inline-flex items-center justify-center hover:bg-background/80 hover:text-foreground text-muted-foreground transition-colors ml-0.5"
              aria-label={t("dashboard.filters.clear")}
            >
              <X className="size-3" />
            </button>
          </Badge>
        )}

        {hasCustomYear && !hasDateRange && (
          <Badge
            variant="secondary"
            className="h-8 gap-1.5 pl-2.5 pr-1.5 py-0 rounded-lg text-xs font-medium bg-muted/70 hover:bg-muted border border-border/60 transition-colors"
          >
            <Calendar className="size-3 text-primary shrink-0" />
            <span>{selectedYear}</span>
            <button
              type="button"
              onClick={() => handleYearChange(currentYear)}
              className="size-5 rounded-md inline-flex items-center justify-center hover:bg-background/80 hover:text-foreground text-muted-foreground transition-colors ml-0.5"
              aria-label={t("dashboard.filters.clear")}
            >
              <X className="size-3" />
            </button>
          </Badge>
        )}

        {isFiltered && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClearAll}
            className="h-8 px-2 text-xs text-muted-foreground hover:text-destructive"
          >
            <RotateCcw className="size-3 mr-1" />
            {t("dashboard.filters.clear_all")}
          </Button>
        )}
      </div>

      {/* Right side: Loading Indicator */}
      {loading && (
        <div className="flex items-center gap-2 text-xs text-muted-foreground animate-pulse shrink-0">
          <Spinner className="size-3.5" />
          <span>{t("dashboard.filters.updating")}</span>
        </div>
      )}
    </div>
  );
}

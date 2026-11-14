"use client";

import { Calendar, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useTranslation } from "@/context/i18n-context";

interface StatsDateFilterBarProps {
  fromDate: string;
  toDate: string;
  onFromDateChange: (value: string) => void;
  onToDateChange: (value: string) => void;
  onApplyPreset: (days: number | null) => void;
  activePreset: number | null;
}

export function StatsDateFilterBar({
  fromDate,
  toDate,
  onFromDateChange,
  onToDateChange,
  onApplyPreset,
  activePreset,
}: StatsDateFilterBarProps) {
  const { t } = useTranslation();
  const hasFilters = Boolean(fromDate || toDate);

  const presets: { label: string; days: number | null }[] = [
    { label: t("daily_verse.stats.preset_7d"), days: 7 },
    { label: t("daily_verse.stats.preset_30d"), days: 30 },
    { label: t("daily_verse.stats.preset_all"), days: null },
  ];

  return (
    <div className="flex flex-col gap-3 rounded-xl border bg-muted/35 p-3 sm:p-4 lg:flex-row lg:items-end lg:justify-between">
      <div className="flex flex-wrap items-center gap-1.5">
        <Calendar className="mr-1 size-4 text-muted-foreground" aria-hidden="true" />
        {presets.map((preset) => {
          const isActive = activePreset === preset.days && (preset.days !== null || !hasFilters);
          return (
            <Button
              key={preset.label}
              type="button"
              size="sm"
              variant={isActive ? "default" : "outline"}
              onClick={() => onApplyPreset(preset.days)}
            >
              {preset.label}
            </Button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <Field className="gap-1.5">
          <FieldLabel htmlFor="stats-from-date" className="text-xs text-muted-foreground">
            {t("daily_verse.filters.from_date")}
          </FieldLabel>
          <Input
            id="stats-from-date"
            type="date"
            value={fromDate}
            onChange={(e) => onFromDateChange(e.target.value)}
            className="h-9 bg-background"
          />
        </Field>
        <Field className="gap-1.5">
          <FieldLabel htmlFor="stats-to-date" className="text-xs text-muted-foreground">
            {t("daily_verse.filters.to_date")}
          </FieldLabel>
          <Input
            id="stats-to-date"
            type="date"
            value={toDate}
            onChange={(e) => onToDateChange(e.target.value)}
            className="h-9 bg-background"
          />
        </Field>
        {hasFilters && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-9 text-muted-foreground"
            onClick={() => onApplyPreset(null)}
          >
            <X className="mr-1 size-3.5" aria-hidden="true" />
            {t("daily_verse.stats.clear_filters")}
          </Button>
        )}
      </div>
    </div>
  );
}

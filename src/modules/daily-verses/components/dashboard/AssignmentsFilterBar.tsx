"use client";

import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import ChruchComboboxField from "@/components/church-field";
import { useTranslation } from "@/context/i18n-context";
import type { DailyVerseAssignmentStatus } from "../../types";

const STATUSES: DailyVerseAssignmentStatus[] = [
  "scheduled",
  "notified",
  "accepted",
  "submitted",
  "approved",
  "changes_requested",
  "published",
  "rejected",
  "expired",
  "reassigned",
  "cancelled",
];

interface AssignmentsFilterBarProps {
  search: string;
  status: string;
  churchId: string;
  onSearchChange: (val: string) => void;
  onStatusChange: (val: string) => void;
  onChurchChange: (val: string) => void;
  onClearFilters: () => void;
}

export function AssignmentsFilterBar({
  search,
  status,
  churchId,
  onSearchChange,
  onStatusChange,
  onChurchChange,
  onClearFilters,
}: AssignmentsFilterBarProps) {
  const { t } = useTranslation();
  const hasFilters = Boolean(search.trim() || status !== "all" || churchId !== "all");

  return (
    <div className="grid grid-cols-1 gap-3 rounded-xl border bg-muted/35 p-3 md:grid-cols-[1.2fr_0.9fr_1fr_auto] md:items-center">
      <div className="relative">
        <Search className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground" aria-hidden="true" />
        <Input
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={t("daily_verse.filters.search")}
          className="h-9 bg-background pl-9"
        />
      </div>

      <Select value={status} onValueChange={onStatusChange}>
        <SelectTrigger className="h-9 bg-background">
          <SelectValue placeholder={t("daily_verse.filters.all_statuses")} />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">{t("daily_verse.filters.all_statuses")}</SelectItem>
          {STATUSES.map((s) => (
            <SelectItem key={s} value={s}>{t(`daily_verse.statuses.${s}`)}</SelectItem>
          ))}
        </SelectContent>
      </Select>

      <div className="min-w-0">
        <ChruchComboboxField
          type="openField"
          enabledClearButton
          value={churchId !== "all" ? Number(churchId) : null}
          onChange={(val) => onChurchChange(val ? String(val) : "all")}
          placeholder={t("daily_verse.member_picker.all_churches")}
          className="h-9 w-full min-w-0 bg-background font-normal"
        />
      </div>

      {hasFilters && (
        <Button type="button" variant="ghost" size="sm" className="h-9 text-muted-foreground" onClick={onClearFilters}>
          <X className="mr-1 size-3.5" aria-hidden="true" />
          {t("daily_verse.stats.clear_filters")}
        </Button>
      )}
    </div>
  );
}

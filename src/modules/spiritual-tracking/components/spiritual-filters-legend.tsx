"use client";

import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search } from "lucide-react";
import { cn } from "cn";
import { useTranslation } from "@/context/i18n-context";

export function SpiritualFiltersLegend({
  search,
  onSearchChange,
  statusFilter,
  onStatusChange,
}: {
  search: string;
  onSearchChange: (val: string) => void;
  statusFilter: string;
  onStatusChange: (val: string) => void;
}) {
  const { t } = useTranslation();

  const legendItems = [
    {
      label: t("spiritual_tracking_page.levels.new_believer"),
      color: "bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800",
      range: `0 – 24 ${t("spiritual_tracking_page.stats.pts")}`,
    },
    {
      label: t("spiritual_tracking_page.levels.growing"),
      color: "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800",
      range: `25 – 49 ${t("spiritual_tracking_page.stats.pts")}`,
    },
    {
      label: t("spiritual_tracking_page.levels.mature"),
      color: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800",
      range: `50 – 74 ${t("spiritual_tracking_page.stats.pts")}`,
    },
    {
      label: t("spiritual_tracking_page.levels.leader"),
      color: "bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800",
      range: `75 – 100 ${t("spiritual_tracking_page.stats.pts")}`,
    },
  ];

  return (
    <>
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
          <Input
            placeholder={t("spiritual_tracking_page.filters.search_placeholder")}
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={statusFilter} onValueChange={onStatusChange}>
          <SelectTrigger className="w-full sm:w-44">
            <SelectValue placeholder={t("spiritual_tracking_page.filters.status")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("spiritual_tracking_page.filters.all_statuses")}</SelectItem>
            <SelectItem value="active">{t("spiritual_tracking_page.filters.active")}</SelectItem>
            <SelectItem value="inactive">{t("spiritual_tracking_page.filters.inactive")}</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="flex flex-wrap items-center gap-2 p-3 rounded-lg bg-muted/30 border border-border/50 text-xs">
        <span className="font-semibold text-muted-foreground shrink-0 mr-1">{t("spiritual_tracking_page.levels.title")}</span>
        {legendItems.map(({ label, color, range }) => (
          <Badge key={label} variant="outline" className={cn("font-medium", color)}>
            {label} <span className="opacity-70 font-normal ml-1">({range})</span>
          </Badge>
        ))}
      </div>
    </>
  );
}


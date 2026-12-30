"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useTranslation } from "@/context/i18n-context";
import type { SortDirection } from "@/hooks/use-table-url-state/types";

const OPTIONS = ["participation:asc", "participation:desc", "name:asc"] as const;

interface TrackingSortSelectProps {
  sortKey: string;
  sortDirection: SortDirection;
  onChange: (key: string, direction: SortDirection) => void;
}

export function TrackingSortSelect({ sortKey, sortDirection, onChange }: TrackingSortSelectProps) {
  const { t } = useTranslation();
  const labels: Record<(typeof OPTIONS)[number], string> = {
    "participation:asc": t("spiritual_tracking_page.sort.lowest"),
    "participation:desc": t("spiritual_tracking_page.sort.highest"),
    "name:asc": t("spiritual_tracking_page.sort.name"),
  };
  const value = sortKey === "name" ? "name:asc" : `participation:${sortDirection}`;

  const handleChange = (next: string) => {
    const [key, direction] = next.split(":");
    onChange(key, direction as SortDirection);
  };

  return (
    <Select value={value} onValueChange={handleChange}>
      <SelectTrigger aria-label={t("spiritual_tracking_page.sort.label")} className="h-10 w-full shrink-0 lg:w-52">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {OPTIONS.map((option) => <SelectItem key={option} value={option}>{labels[option]}</SelectItem>)}
      </SelectContent>
    </Select>
  );
}

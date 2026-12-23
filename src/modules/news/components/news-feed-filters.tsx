"use client";

import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTranslation } from "@/context/i18n-context";
import { Search } from "lucide-react";

interface NewsFeedFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  filterStatus: string;
  onStatusChange: (value: string) => void;
}

export function NewsFeedFilters({
  search,
  onSearchChange,
  filterStatus,
  onStatusChange,
}: NewsFeedFiltersProps) {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col sm:flex-row items-center gap-2">
      <div className="relative flex-1 w-full">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
        <Input
          type="search"
          aria-label={t("news.filters.search_placeholder")}
          placeholder={t("news.filters.search_placeholder")}
          className="h-10 pl-9"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>

      <Select value={filterStatus} onValueChange={onStatusChange}>
        <SelectTrigger className="w-full sm:w-[180px] h-10">
          <SelectValue placeholder={t("news.filters.status_placeholder")} />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">{t("news.filters.all_statuses")}</SelectItem>
          <SelectItem value="published">{t("news.status.published")}</SelectItem>
          <SelectItem value="draft">{t("news.status.draft")}</SelectItem>
          <SelectItem value="archived">{t("news.status.archived")}</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}


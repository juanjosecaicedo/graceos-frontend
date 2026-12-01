"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Filter, Search, X } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";

interface NotificationsFilterInputsProps {
  searchTerm: string;
  onSearchChange: (val: string) => void;
  filterPriority: string;
  onPriorityChange: (val: string) => void;
  isFiltered: boolean;
  onClear: () => void;
}

export function NotificationsFilterInputs({
  searchTerm,
  onSearchChange,
  filterPriority,
  onPriorityChange,
  isFiltered,
  onClear,
}: NotificationsFilterInputsProps) {
  const { t } = useTranslation();

  return (
    <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder={t("notifications.filters.search_placeholder")}
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-9 pr-8"
        />
        {searchTerm && (
          <button
            onClick={() => onSearchChange("")}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="size-3.5" />
          </button>
        )}
      </div>

      <div className="flex items-center gap-2">
        <Select value={filterPriority} onValueChange={onPriorityChange}>
          <SelectTrigger className="w-full sm:w-[190px]">
            <div className="flex items-center gap-2 truncate">
              <Filter className="size-3.5 text-muted-foreground" />
              <SelectValue placeholder={t("notifications.filters.filter_priority")} />
            </div>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("notifications.filters.all_priorities")}</SelectItem>
            <SelectItem value="baja">{t("notifications.priorities.low")}</SelectItem>
            <SelectItem value="normal">{t("notifications.priorities.normal")}</SelectItem>
            <SelectItem value="alta">{t("notifications.priorities.high")}</SelectItem>
            <SelectItem value="urgente">{t("notifications.priorities.urgent")}</SelectItem>
          </SelectContent>
        </Select>

        {isFiltered && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onClear}
            className="h-9 px-2.5 text-xs text-muted-foreground hover:text-foreground"
          >
            <X className="mr-1 size-3.5" />
            {t("notifications.filters.clear_search")}
          </Button>
        )}
      </div>
    </div>
  );
}


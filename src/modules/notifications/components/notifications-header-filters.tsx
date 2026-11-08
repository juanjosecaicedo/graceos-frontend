"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCheck, Loader2 } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import { NotificationsFilterInputs } from "./notifications-filter-inputs";
import { NotificationsStatusTabs } from "./notifications-status-tabs";

interface NotificationsHeaderFiltersProps {
  stats: { total: number; unread: number };
  statusFilter: "all" | "unread" | "read";
  onStatusFilterChange: (val: "all" | "unread" | "read") => void;
  searchTerm: string;
  onSearchChange: (val: string) => void;
  filterPriority: string;
  onPriorityChange: (val: string) => void;
  isFiltered: boolean;
  onClearFilters: () => void;
  onMarkAllAsRead: () => void;
  isMarkingAllPending: boolean;
}

export function NotificationsHeaderFilters({
  stats,
  statusFilter,
  onStatusFilterChange,
  searchTerm,
  onSearchChange,
  filterPriority,
  onPriorityChange,
  isFiltered,
  onClearFilters,
  onMarkAllAsRead,
  isMarkingAllPending,
}: NotificationsHeaderFiltersProps) {
  const { t } = useTranslation();

  return (
    <CardHeader className="border-b bg-muted/20 pb-4">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-3">
            <CardTitle className="text-xl font-semibold tracking-tight">
              {t("notifications.history.title")}
            </CardTitle>
            {stats.unread > 0 && (
              <Badge variant="secondary" className="bg-amber-500/15 text-amber-700 dark:text-amber-300 font-medium">
                {stats.unread} {t("notifications.status.unread").toLowerCase()}
              </Badge>
            )}
          </div>
          <CardDescription>{t("notifications.history.description")}</CardDescription>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {stats.unread > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={onMarkAllAsRead}
              disabled={isMarkingAllPending}
              className="h-9 gap-1.5 text-xs font-medium border-primary/20 hover:border-primary/40 hover:bg-primary/5"
            >
              {isMarkingAllPending ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <CheckCheck className="size-3.5 text-primary" />
              )}
              <span>{t("notifications.mark_all_as_read")}</span>
            </Button>
          )}

          <NotificationsStatusTabs
            statusFilter={statusFilter}
            onStatusFilterChange={onStatusFilterChange}
            unreadCount={stats.unread}
          />
        </div>
      </div>

      <NotificationsFilterInputs
        searchTerm={searchTerm}
        onSearchChange={onSearchChange}
        filterPriority={filterPriority}
        onPriorityChange={onPriorityChange}
        isFiltered={isFiltered}
        onClear={onClearFilters}
      />
    </CardHeader>
  );
}

"use client";

import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTranslation } from "@/context/i18n-context";

interface NotificationsStatusTabsProps {
  statusFilter: "all" | "unread" | "read";
  onStatusFilterChange: (val: "all" | "unread" | "read") => void;
  unreadCount: number;
}

export function NotificationsStatusTabs({
  statusFilter,
  onStatusFilterChange,
  unreadCount,
}: NotificationsStatusTabsProps) {
  const { t } = useTranslation();

  return (
    <Tabs
      value={statusFilter}
      onValueChange={(val) => onStatusFilterChange(val as "all" | "unread" | "read")}
      className="w-full sm:w-auto"
    >
      <TabsList className="grid w-full grid-cols-3 sm:w-auto">
        <TabsTrigger value="all" className="px-3 text-xs sm:text-sm">
          {t("notifications.filters.status_all")}
        </TabsTrigger>
        <TabsTrigger value="unread" className="gap-1.5 px-3 text-xs sm:text-sm">
          {t("notifications.filters.status_unread")}
          {unreadCount > 0 && (
            <Badge
              variant="secondary"
              className="px-1.5 py-0 text-[10px] font-medium bg-amber-500/15 text-amber-700 dark:text-amber-300"
            >
              {unreadCount}
            </Badge>
          )}
        </TabsTrigger>
        <TabsTrigger value="read" className="px-3 text-xs sm:text-sm">
          {t("notifications.filters.status_read")}
        </TabsTrigger>
      </TabsList>
    </Tabs>
  );
}


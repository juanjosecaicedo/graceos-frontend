"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DropdownMenuLabel } from "@/components/ui/dropdown-menu";
import { CheckCheck } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";

interface NotificationCenterHeaderProps {
  unreadCount: number;
  onMarkAllAsRead: () => void;
}

export function NotificationCenterHeader({
  unreadCount,
  onMarkAllAsRead,
}: NotificationCenterHeaderProps) {
  const { t } = useTranslation();

  return (
    <DropdownMenuLabel className="flex items-center justify-between px-4 py-3 bg-muted/30 border-b">
      <div className="flex items-center gap-2">
        <span className="font-semibold text-sm">{t("notifications.title")}</span>
        {unreadCount > 0 && (
          <Badge
            variant="secondary"
            className="px-1.5 py-0 text-[10px] font-medium bg-amber-500/15 text-amber-700 dark:text-amber-300"
          >
            {unreadCount}
          </Badge>
        )}
      </div>
      {unreadCount > 0 && (
        <Button
          variant="ghost"
          size="sm"
          onClick={onMarkAllAsRead}
          className="h-auto p-1 text-xs text-muted-foreground hover:text-foreground gap-1"
        >
          <CheckCheck className="size-3 text-primary" />
          <span>{t("notifications.mark_all_as_read")}</span>
        </Button>
      )}
    </DropdownMenuLabel>
  );
}


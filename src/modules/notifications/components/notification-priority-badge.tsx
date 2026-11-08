"use client";

import { Badge } from "@/components/ui/badge";
import { useTranslation } from "@/context/i18n-context";

interface NotificationPriorityBadgeProps {
  priority: string | null;
}

export function NotificationPriorityBadge({
  priority,
}: NotificationPriorityBadgeProps) {
  const { t } = useTranslation();
  if (!priority) return null;

  switch (priority.toLowerCase()) {
    case "urgente":
      return (
        <Badge variant="secondary" className="bg-red-500/10 text-red-700 dark:text-red-300 border-red-500/20 text-[11px] font-normal">
          {t("notifications.priorities.urgent")}
        </Badge>
      );
    case "alta":
      return (
        <Badge variant="secondary" className="bg-orange-500/10 text-orange-700 dark:text-orange-300 border-orange-500/20 text-[11px] font-normal">
          {t("notifications.priorities.high")}
        </Badge>
      );
    case "normal":
      return (
        <Badge variant="secondary" className="bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/20 text-[11px] font-normal">
          {t("notifications.priorities.normal")}
        </Badge>
      );
    case "baja":
      return (
        <Badge variant="outline" className="text-muted-foreground text-[11px] font-normal">
          {t("notifications.priorities.low")}
        </Badge>
      );
    default:
      return (
        <Badge variant="outline" className="text-xs font-normal">
          {priority}
        </Badge>
      );
  }
}


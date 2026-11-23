"use client";

import { Badge } from "@/components/ui/badge";
import { ArrowRight, Clock } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import { NotificationData } from "@/modules/notifications/types";
import { cn } from "cn";
import { getNotificationIcon } from "../utils/notification-icons";
import { getNotificationDisplayText } from "../utils/resolve-notification-text";
import { NotificationPriorityBadge } from "./notification-priority-badge";

interface NotificationListItemProps {
  notification: NotificationData;
  onItemClick: (notification: NotificationData) => void;
}

export function NotificationListItem({
  notification,
  onItemClick,
}: NotificationListItemProps) {
  const { t } = useTranslation();
  const typeInfo = getNotificationIcon(notification.type);
  const IconComponent = typeInfo.icon;
  const isUnread = !notification.read_at;
  const isClickable = Boolean(notification.notifiable_type && notification.source_id);
  const { title, message } = getNotificationDisplayText(notification, t);

  return (
    <div
      onClick={() => onItemClick(notification)}
      className={cn(
        "group relative flex items-start gap-4 rounded-xl border p-4 transition-all duration-200",
        isUnread
          ? "border-l-4 border-l-primary bg-primary/[0.02] dark:bg-primary/[0.04] shadow-xs"
          : "bg-card hover:bg-muted/40",
        isClickable && "cursor-pointer hover:border-primary/40 hover:shadow-sm"
      )}
    >
      <div className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl border", typeInfo.color)}>
        <IconComponent className="size-5" />
      </div>

      <div className="flex flex-1 flex-col gap-1.5 min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-semibold text-sm tracking-tight text-foreground truncate max-w-[400px]">
            {title}
          </h3>
          <NotificationPriorityBadge priority={notification.priority} />
          <Badge
            variant={isUnread ? "default" : "secondary"}
            className={cn("text-[10px] px-2 py-0 font-normal", isUnread && "bg-primary text-primary-foreground")}
          >
            {isUnread && <span className="mr-1 size-1.5 rounded-full bg-primary-foreground animate-pulse" />}
            {isUnread ? t("notifications.status.unread") : t("notifications.status.read")}
          </Badge>
        </div>

        {message && (
          <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
            {message}
          </p>
        )}

        <div className="mt-1 flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <Clock className="size-3.5 text-muted-foreground/70" />
            <span>{notification.created_at}</span>
          </div>

          {isClickable && (
            <span className="flex items-center font-medium text-xs text-primary opacity-80 group-hover:opacity-100 transition-opacity">
              <span>{t("common.view_details")}</span>
              <ArrowRight className="ml-1 size-3.5 transition-transform group-hover:translate-x-1" />
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

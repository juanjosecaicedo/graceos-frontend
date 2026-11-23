"use client";

import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { useTranslation } from "@/context/i18n-context";
import { cn } from "cn";
import { NotificationData } from "../types";
import { getNotificationIcon } from "../utils/notification-icons";
import { getNotificationDisplayText } from "../utils/resolve-notification-text";

interface NotificationCenterItemProps {
  notification: NotificationData;
  onClick: () => void;
}

export function NotificationCenterItem({
  notification,
  onClick,
}: NotificationCenterItemProps) {
  const { t } = useTranslation();
  const typeInfo = getNotificationIcon(notification.type);
  const IconComponent = typeInfo.icon;
  const isUnread = !notification.read_at;
  const { title, message } = getNotificationDisplayText(notification, t);

  return (
    <DropdownMenuItem
      className={cn(
        "flex items-start gap-3 p-3.5 cursor-pointer focus:bg-muted/60 transition-colors",
        isUnread && "bg-primary/[0.03]"
      )}
      onClick={onClick}
    >
      <div className={cn("flex size-8 shrink-0 items-center justify-center rounded-lg border", typeInfo.color)}>
        <IconComponent className="size-4" />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-1">
          <p className={cn("text-xs tracking-tight truncate", isUnread ? "font-semibold text-foreground" : "font-medium text-foreground/80")}>
            {title}
          </p>
          {isUnread && <span className="size-1.5 rounded-full bg-primary shrink-0" />}
        </div>
        {message && (
          <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5 leading-relaxed">
            {message}
          </p>
        )}
        <p className="text-[10px] text-muted-foreground/70 mt-1">
          {notification.created_at}
        </p>
      </div>
    </DropdownMenuItem>
  );
}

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
        "flex items-start gap-3 p-3 rounded-lg cursor-pointer focus:bg-muted/60 transition-colors",
        isUnread && "bg-primary/[0.04]"
      )}
      onClick={onClick}
    >
      <div className={cn("flex size-9 shrink-0 items-center justify-center rounded-lg border mt-0.5", typeInfo.color)}>
        <IconComponent className="size-4" />
      </div>

      <div className="flex-1 min-w-0 space-y-1">
        <div className="flex items-start justify-between gap-2">
          <p className={cn("text-xs leading-snug break-words", isUnread ? "font-semibold text-foreground" : "font-medium text-foreground/85")}>
            {title}
          </p>
          {isUnread && <span className="mt-1.5 size-2 rounded-full bg-primary shrink-0" />}
        </div>
        {message && (
          <p className="text-xs text-muted-foreground leading-relaxed break-words">
            {message}
          </p>
        )}
        <p className="text-[11px] text-muted-foreground/75 pt-0.5">
          {notification.created_at}
        </p>
      </div>
    </DropdownMenuItem>
  );
}

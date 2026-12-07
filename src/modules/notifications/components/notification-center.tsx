"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, ArrowRight, BellOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useTranslation } from "@/context/i18n-context";
import { useNotifications } from "@/modules/notifications/hooks/useNotificationsQueries";
import { useNotificationsMutations } from "@/modules/notifications/hooks/useNotificationsMutations";
import { useNotificationsStream } from "@/modules/notifications/hooks/useNotificationsStream";
import { resolveNotificationRoute } from "@/modules/notifications/hooks/useNotificationsContentState";
import { NotificationCenterHeader } from "./notification-center-header";
import { NotificationCenterItem } from "./notification-center-item";

export function NotificationCenter() {
  const { t, locale } = useTranslation();
  const [open, setOpen] = useState(false);
  const router = useRouter();
  useNotificationsStream();

  const { data } = useNotifications(1);
  const { markAsRead, markAllAsRead } = useNotificationsMutations();
  const notificationList = data?.notifications ?? [];
  const unreadCount = notificationList.filter((n) => !n.read_at).length;

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative size-10 rounded-[10px]">
          <Bell className="size-4" />
          {unreadCount > 0 && (
            <span className="absolute top-1.5 right-1.5 flex size-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75" />
              <span className="relative inline-flex size-2.5 rounded-full bg-red-500" />
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        className="w-[calc(100vw-2rem)] sm:w-[400px] p-0 border-border/80 shadow-lg rounded-xl overflow-hidden"
        align="end"
        sideOffset={8}
        collisionPadding={16}
      >
        <NotificationCenterHeader unreadCount={unreadCount} onMarkAllAsRead={() => markAllAsRead.mutate()} />
        <ScrollArea className="h-[340px]">
          {notificationList.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 px-6 text-center">
              <div className="flex size-10 items-center justify-center rounded-full bg-muted mb-2.5">
                <BellOff className="size-5 text-muted-foreground" />
              </div>
              <p className="text-sm font-medium text-foreground">{t("notifications.history.no_notifications")}</p>
              <p className="text-xs text-muted-foreground mt-1">{t("notifications.history.no_notifications_desc")}</p>
            </div>
          ) : (
            <div className="flex flex-col gap-1 p-2">
              {notificationList.map((notification) => (
                <NotificationCenterItem
                  key={notification.id}
                  notification={notification}
                  onClick={() => {
                    if (!notification.read_at) markAsRead.mutate(notification.id);
                    setOpen(false);
                    router.push(resolveNotificationRoute(notification, locale));
                  }}
                />
              ))}
            </div>
          )}
        </ScrollArea>
        <DropdownMenuSeparator className="m-0" />
        <div className="p-2 bg-muted/10">
          <Button
            variant="ghost"
            size="sm"
            asChild
            className="w-full justify-between h-9 px-3 text-xs font-medium text-primary hover:text-primary hover:bg-primary/5 rounded-lg"
            onClick={() => setOpen(false)}
          >
            <Link href={`/${locale}/notifications`}>
              <span>{t("notifications.history.title")}</span>
              <ArrowRight className="size-3.5" />
            </Link>
          </Button>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

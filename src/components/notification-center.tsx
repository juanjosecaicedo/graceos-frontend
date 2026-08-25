"use client"

import { useState } from "react"
import { Bell } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useTranslation } from "@/context/i18n-context"
import { useNotifications } from "@/modules/notifications/hooks/useNotificationsQueries"
import { useNotificationsMutations } from "@/modules/notifications/hooks/useNotificationsMutations"
import { useNotificationsStream } from "@/modules/notifications/hooks/useNotificationsStream"
import type { NotificationData } from "@/modules/notifications/types"

export function NotificationCenter() {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)

  // Suscripción al stream SSE de notificaciones en tiempo real
  useNotificationsStream()

  const { data } = useNotifications(1)
  const { markAsRead, markAllAsRead } = useNotificationsMutations()
  const notificationList = data?.notifications ?? []
  const unreadCount = notificationList.filter((n) => !n.read_at).length

  const getDescription = (n: NotificationData) => n.message || ""
  const getTime = (n: NotificationData) => n.created_at || ""

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="icon" className="relative">
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <Badge
              variant="destructive"
              className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 text-xs"
            >
              {unreadCount}
            </Badge>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-80" align="end">
        <DropdownMenuLabel className="flex items-center justify-between">
          {t('notifications.title')}
          {unreadCount > 0 && (
            <Button variant="ghost" size="sm" onClick={() => markAllAsRead.mutate()} className="h-auto p-0 text-xs">
              {t('notifications.mark_all_as_read')}
            </Button>
          )}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <ScrollArea className="h-[300px]">
          {notificationList.map((notification) => (
            <DropdownMenuItem
              key={notification.id}
              className="flex flex-col items-start p-3 cursor-pointer"
              onClick={() => markAsRead.mutate(notification.id)}
            >
              <div className="flex w-full items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <p className={`text-sm font-medium ${!notification.read_at ? "font-semibold" : ""}`}>
                      {notification.title}
                    </p>
                    {!notification.read_at && <div className="h-2 w-2 bg-blue-600 rounded-full" />}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{getDescription(notification)}</p>
                  <p className="text-xs text-muted-foreground mt-1">{getTime(notification)}</p>
                </div>
              </div>
            </DropdownMenuItem>
          ))}
        </ScrollArea>
        {notificationList.length === 0 && (
          <div className="p-4 text-center text-sm text-muted-foreground">{t('notifications.no_notifications')}</div>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}


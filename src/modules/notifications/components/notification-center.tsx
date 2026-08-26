"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Bell, Calendar, Clock, Church, Users, CheckCheck, ArrowRight, BellOff } from "lucide-react"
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
import { cn } from "@/lib/utils"

function getNotificationIcon(type: string) {
  if (type.includes("event") || type.includes("Event")) {
    return { icon: Calendar, color: "bg-purple-500/10 text-purple-600 dark:text-purple-400" }
  }
  if (type.includes("Appointment")) {
    return { icon: Clock, color: "bg-blue-500/10 text-blue-600 dark:text-blue-400" }
  }
  if (type.includes("Service")) {
    return { icon: Church, color: "bg-amber-500/10 text-amber-600 dark:text-amber-400" }
  }
  if (type.includes("Volunteer")) {
    return { icon: Users, color: "bg-rose-500/10 text-rose-600 dark:text-rose-400" }
  }
  return { icon: Bell, color: "bg-primary/10 text-primary" }
}

export function NotificationCenter() {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const router = useRouter()

  // Suscripción al stream SSE de notificaciones en tiempo real
  useNotificationsStream()

  const { data } = useNotifications(1)
  const { markAsRead, markAllAsRead } = useNotificationsMutations()
  const notificationList = data?.notifications ?? []
  const unreadCount = notificationList.filter((n) => !n.read_at).length

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative size-9 rounded-full">
          <Bell className="size-4" />
          {unreadCount > 0 && (
            <span className="absolute top-1.5 right-1.5 flex size-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
              <span className="relative inline-flex size-2.5 rounded-full bg-primary" />
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-80 sm:w-96 p-0 border-border/80 shadow-lg" align="end">
        <DropdownMenuLabel className="flex items-center justify-between p-3.5 bg-muted/30 border-b">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-sm">{t('notifications.title')}</span>
            {unreadCount > 0 && (
              <Badge variant="secondary" className="px-1.5 py-0 text-[10px] font-medium bg-amber-500/15 text-amber-700 dark:text-amber-300">
                {unreadCount}
              </Badge>
            )}
          </div>
          {unreadCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => markAllAsRead.mutate()}
              className="h-auto p-1 text-xs text-muted-foreground hover:text-foreground gap-1"
            >
              <CheckCheck className="size-3 text-primary" />
              <span>{t('notifications.mark_all_as_read')}</span>
            </Button>
          )}
        </DropdownMenuLabel>

        <ScrollArea className="h-[320px]">
          {notificationList.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 px-4 text-center">
              <div className="flex size-10 items-center justify-center rounded-full bg-muted mb-2">
                <BellOff className="size-5 text-muted-foreground" />
              </div>
              <p className="text-sm font-medium text-foreground">{t('notifications.history.no_notifications')}</p>
              <p className="text-xs text-muted-foreground mt-1">{t('notifications.history.no_notifications_desc')}</p>
            </div>
          ) : (
            <div className="divide-y divide-border/40">
              {notificationList.map((notification) => {
                const typeInfo = getNotificationIcon(notification.type)
                const IconComponent = typeInfo.icon
                const isUnread = !notification.read_at

                return (
                  <DropdownMenuItem
                    key={notification.id}
                    className={cn(
                      "flex items-start gap-3 p-3.5 cursor-pointer focus:bg-muted/60 transition-colors",
                      isUnread && "bg-primary/[0.03]"
                    )}
                    onClick={() => {
                      if (isUnread) {
                        markAsRead.mutate(notification.id)
                      }
                      setOpen(false)
                      router.push("/notifications")
                    }}
                  >
                    <div className={cn("flex size-8 shrink-0 items-center justify-center rounded-lg border", typeInfo.color)}>
                      <IconComponent className="size-4" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <p className={cn("text-xs tracking-tight truncate", isUnread ? "font-semibold text-foreground" : "font-medium text-foreground/80")}>
                          {notification.title}
                        </p>
                        {isUnread && <span className="size-1.5 rounded-full bg-primary shrink-0" />}
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5 leading-relaxed">
                        {notification.message}
                      </p>
                      <p className="text-[10px] text-muted-foreground/70 mt-1">
                        {notification.created_at}
                      </p>
                    </div>
                  </DropdownMenuItem>
                )
              })}
            </div>
          )}
        </ScrollArea>

        <DropdownMenuSeparator className="m-0" />

        <div className="p-2 bg-muted/10">
          <Button
            variant="ghost"
            size="sm"
            asChild
            className="w-full justify-between h-8 text-xs font-medium text-primary hover:text-primary hover:bg-primary/5"
            onClick={() => setOpen(false)}
          >
            <Link href="/notifications">
              <span>{t('notifications.history.title')}</span>
              <ArrowRight className="size-3.5" />
            </Link>
          </Button>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}



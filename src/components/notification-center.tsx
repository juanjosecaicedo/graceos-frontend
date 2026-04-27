"use client"

import { useEffect, useState } from "react"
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

interface ApiNotification {
  id: number
  title: string
  message?: string
  description?: string
  date?: string
  time?: string
  createdAt?: string
  read?: boolean
  type?: string
}

export function NotificationCenter() {
  const { t } = useTranslation()
  const [notificationList, setNotificationList] = useState<ApiNotification[]>([])
  const [open, setOpen] = useState(false)
  const unreadCount = notificationList.filter((n) => !n.read).length

  const fetchNotifications = async () => {
    try {
      const params = new URLSearchParams({ page: "1", perPage: "10", type: "all" })
      const res = await fetch(`/api/notifications?${params.toString()}`)
      if (!res.ok) return
      const data = await res.json()
      const items: ApiNotification[] = data?.data ?? []
      setNotificationList(items)
    } catch (e) {
      // Silenciar errores en el dropdown
      console.error("No se pudieron cargar las notificaciones del dropdown", e)
    }
  }

  useEffect(() => {
    // Cargar en el primer render para tener el badge actualizado
    fetchNotifications()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const markAsRead = async (id: number) => {
    try {
      // Persistir en backend
      await fetch(`/api/notifications/${id}/read`, { method: "POST" })
    } catch (e) {
      console.error("No se pudo marcar como leída", e)
    } finally {
      // Optimista + refresco
      setNotificationList((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)))
    }
  }

  const markAllAsRead = async () => {
    try {
      await fetch(`/api/notifications/read`, { method: "POST" })
    } catch (e) {
      console.error("No se pudieron marcar todas como leídas", e)
    } finally {
      setNotificationList((prev) => prev.map((n) => ({ ...n, read: true })))
    }
  }

  const getDescription = (n: ApiNotification) => n.message || n.description || ""
  const getTime = (n: ApiNotification) => n.time || n.date || ""

  return (
    <DropdownMenu open={open} onOpenChange={(o) => { setOpen(o); if (o) fetchNotifications() }}>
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
            <Button variant="ghost" size="sm" onClick={markAllAsRead} className="h-auto p-0 text-xs">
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
              onClick={() => markAsRead(notification.id)}
            >
              <div className="flex w-full items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <p className={`text-sm font-medium ${!notification.read ? "font-semibold" : ""}`}>
                      {notification.title}
                    </p>
                    {!notification.read && <div className="h-2 w-2 bg-blue-600 rounded-full" />}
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


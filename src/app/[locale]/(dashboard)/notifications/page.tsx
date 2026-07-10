"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Search,
  Bell,
  Send,
  Eye,
  Loader2,
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { useTranslation } from "@/context/i18n-context"
import { useNotifications } from "@/modules/notifications/hooks/useNotificationsQueries"

export default function NotificationsPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [filterType, setFilterType] = useState("all")
  const [currentPage, setCurrentPage] = useState(1)
  const { toast } = useToast()
  const { t } = useTranslation()

  const {
    data: notificationsData,
    isFetching: loading,
    error: notificationsError,
  } = useNotifications(currentPage)

  useEffect(() => {
    if (notificationsError) {
      toast({
        title: t("common.error"),
        description: t("notifications.messages.load_error_desc"),
        variant: "destructive",
      })
    }
  }, [notificationsError, t, toast])

  const notifications = notificationsData?.notifications ?? []
  const totalPages = notificationsData?.totalPages ?? 1
  const stats = notificationsData?.stats ?? { total: 0, unread: 0, readRate: 0 }

  const filteredNotifications = notifications.filter(notification => {
    const matchesSearch = notification.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      notification.message.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesPriority = filterType === "all" || notification.priority === filterType
    return matchesSearch && matchesPriority
  })

  const getPriorityColor = (priority: string) => {
    const colors = {
      urgente: "bg-red-100 text-red-800 border-red-200",
      alta: "bg-orange-100 text-orange-800 border-orange-200",
      normal: "bg-blue-100 text-blue-800 border-blue-200",
      baja: "bg-gray-100 text-gray-800 border-gray-200",
    }
    return colors[priority as keyof typeof colors] || colors.normal
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t("notifications.title")}</h1>
          <p className="text-muted-foreground">
            {t("notifications.description")}
          </p>
        </div>
      </div>

      {/* Estadísticas */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t("notifications.stats.total")}</CardTitle>
            <Bell className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t("notifications.stats.unread")}</CardTitle>
            <Send className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.unread}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t("notifications.stats.read_rate")}</CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.readRate}%</div>
            <p className="text-xs text-muted-foreground">{t("notifications.stats.average")}</p>
          </CardContent>
        </Card>
      </div>

      {/* Filtros */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder={t("notifications.filters.search_placeholder")}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-8"
          />
        </div>
        <Select value={filterType} onValueChange={setFilterType}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder={t("notifications.filters.filter_priority")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("notifications.filters.all_priorities")}</SelectItem>
            <SelectItem value="baja">{t("notifications.priorities.low")}</SelectItem>
            <SelectItem value="normal">{t("notifications.priorities.normal")}</SelectItem>
            <SelectItem value="alta">{t("notifications.priorities.high")}</SelectItem>
            <SelectItem value="urgente">{t("notifications.priorities.urgent")}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Lista de notificaciones */}
      <Card>
        <CardHeader>
          <CardTitle>{t("notifications.history.title")}</CardTitle>
          <CardDescription>
            {t("notifications.history.description")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin" />
            </div>
          ) : filteredNotifications.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              {t("notifications.history.no_notifications")}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredNotifications.map((notification) => (
                <div
                  key={notification.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent transition-colors"
                >
                  <div className="flex items-start space-x-4 flex-1">
                    <div className="flex-shrink-0">
                      <Bell className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-medium truncate">{notification.title}</h3>
                        {notification.priority && (
                          <Badge
                            variant="outline"
                            className={`text-xs ${getPriorityColor(notification.priority)}`}
                          >
                            {notification.priority}
                          </Badge>
                        )}
                        <Badge variant={notification.read_at ? "secondary" : "default"}>
                          {notification.read_at ? t("notifications.status.read") : t("notifications.status.unread")}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2 line-clamp-2">
                        {notification.message}
                      </p>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span>🕒 {notification.created_at}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Paginación simple */}
          {totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-6">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
              >
                {t("common.previous")}
              </Button>
              <span className="flex items-center px-4 text-sm text-muted-foreground">
                {t("common.page_x_of_y", { current: currentPage, total: totalPages })}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
              >
                {t("common.next")}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
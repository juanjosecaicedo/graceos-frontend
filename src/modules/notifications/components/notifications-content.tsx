'use client'

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { useTranslation } from "@/context/i18n-context"
import { useNotifications } from "@/modules/notifications/hooks/useNotificationsQueries"
import NotificationStats from "@/modules/notifications/components/notification-stats"
import NotificationList from "@/modules/notifications/components/notification-list"
import { NotificationData } from "../types"


const NOTIFIABLE_ROUTES: Record<string, string> = {
  "event": "/events",
  "App\\Notifications\\Appointment\\AppointmentCreatedNotification": "/appointments",
  "App\\Notifications\\Service\\ServiceCreatedNotification": "/services",
  "App\\Notifications\\Volunteer\\VolunteerEnrollmentCreatedNotification": "volunteering"
};


export default function NotificationsContent() {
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

  const filteredNotifications = notifications.filter((notification) => {
    const matchesSearch = notification.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      notification.message.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesPriority = filterType === "all" || notification.priority === filterType
    return matchesSearch && matchesPriority
  })

  const resolveNotifiable = (notification: NotificationData): string => {
    const basePath = NOTIFIABLE_ROUTES[notification.type];

    return basePath ? `${basePath}/${notification.source_id}` : "/notifications";
  };

  return (
    <div className="space-y-6">
      <NotificationStats stats={stats} />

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

      <Card>
        <CardHeader>
          <CardTitle>{t("notifications.history.title")}</CardTitle>
          <CardDescription>
            {t("notifications.history.description")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <NotificationList
            notifications={filteredNotifications}
            loading={loading}
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            resolveNotifiable={resolveNotifiable}
          />
        </CardContent>
      </Card>
    </div>
  )
}

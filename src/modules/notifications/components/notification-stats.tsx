import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Bell, Send, Eye } from "lucide-react"
import { useTranslation } from "@/context/i18n-context"
import { NotificationStats as NotificationStatsType } from "@/modules/notifications/types"

export default function NotificationStats({ stats }: { stats: NotificationStatsType }) {
  const { t } = useTranslation()

  return (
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
  )
}

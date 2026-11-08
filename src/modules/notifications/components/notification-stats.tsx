import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Bell, BellRing, CheckCheck } from "lucide-react"
import { useTranslation } from "@/context/i18n-context"
import { NotificationStats as NotificationStatsType } from "@/modules/notifications/types"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"

export default function NotificationStats({ stats }: { stats: NotificationStatsType }) {
  const { t } = useTranslation()

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <Card className="relative overflow-hidden transition-all hover:shadow-md">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {t("notifications.stats.total")}
          </CardTitle>
          <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Bell className="size-4" />
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-1">
          <div className="text-2xl font-bold tracking-tight">{stats.total}</div>
          <p className="text-xs text-muted-foreground">
            {t("notifications.history.title")}
          </p>
        </CardContent>
      </Card>

      <Card className="relative overflow-hidden transition-all hover:shadow-md">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {t("notifications.stats.unread")}
          </CardTitle>
          <div className="flex size-9 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
            <BellRing className="size-4" />
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className="text-2xl font-bold tracking-tight">{stats.unread}</span>
            {stats.unread > 0 && (
              <Badge variant="secondary" className="gap-1 text-[11px] font-normal bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20">
                <span className="size-1.5 rounded-full bg-amber-500 animate-pulse" />
                {t("notifications.stats.pending")}
              </Badge>
            )}
          </div>
          <p className="text-xs text-muted-foreground">
            {stats.unread === 1
              ? t("notifications.stats.pending_review_singular")
              : t("notifications.stats.pending_review", { count: stats.unread })}
          </p>
        </CardContent>
      </Card>

      <Card className="relative overflow-hidden transition-all hover:shadow-md">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {t("notifications.stats.read_rate")}
          </CardTitle>
          <div className="flex size-9 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <CheckCheck className="size-4" />
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-1.5">
          <div className="text-2xl font-bold tracking-tight">{stats.readRate}%</div>
          <Progress
            value={stats.readRate}
            className="h-1.5 bg-emerald-500/10 [&>[data-slot=progress-indicator]]:bg-emerald-500"
          />
        </CardContent>
      </Card>
    </div>
  )
}

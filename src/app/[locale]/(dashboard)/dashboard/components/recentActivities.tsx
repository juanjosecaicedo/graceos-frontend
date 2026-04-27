import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Bell, FileText, PencilRulerIcon, TrashIcon, UserPlus } from "lucide-react";
import { getTimeAgo } from "@/lib/time-utils";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useRecentActivities } from "@/hooks/queries/useStatistics";
import { Daum } from "@/types/auditLgs";
import LoadingSpinner from "@/components/loading-spinner";
import { useTranslation } from "@/context/i18n-context";

export default function RecentActivities() {
  const { t, locale } = useTranslation()
  const { data, isLoading } = useRecentActivities()
  const activities = data?.data || []

  return (
    <div>
      <LoadingSpinner title={t("dashboard.recent_activities.loading")} isLoading={isLoading} />
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            {t("dashboard.recent_activities.title")}
          </CardTitle>
          <CardDescription>{t("dashboard.recent_activities.description")}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {activities.map((activity: Daum) => {
              let time = getTimeAgo(new Date(activity.createdAt), {
                locale: locale as any,
                showSeconds: true
              })
              let icon = <FileText className="h-4 w-4 text-gray-600" /> // Ícono por defecto

              if (activity.action === "CREATE") {
                icon = <UserPlus className="h-4 w-4 text-green-600" />
              } else if (activity.action === "UPDATE") {
                icon = <PencilRulerIcon className="h-4 w-4 text-blue-600" />
              } else if (activity.action === "DELETE") {
                icon = <TrashIcon className="h-4 w-4 text-red-600" />
              }

              return (
                <div key={activity.id} className="flex items-start space-x-3">
                  <div className="flex-shrink-0">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted">
                      {icon}
                    </div>
                  </div>
                  <div className="flex-1 space-y-1">
                    <p className="text-sm font-medium leading-none">{activity.description}</p>
                    <p className="text-sm text-muted-foreground">{t("dashboard.recent_activities.action")}: {activity.action}</p>
                    <p className="text-sm text-muted-foreground">{t("dashboard.recent_activities.by")}: {activity.user?.fullName}</p>
                    <p className="text-xs text-muted-foreground">{time}</p>
                  </div>
                </div>
              )
            })}
            <Button variant="link" asChild className="text-sm text-muted-foreground">
              <Link href={`/${locale}/audit-logs`}>{t("dashboard.recent_activities.view_more")}</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
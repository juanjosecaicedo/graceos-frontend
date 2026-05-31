import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Bell, FileText, PencilRulerIcon, TrashIcon, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useRecentActivities } from "@/hooks/queries/useStatistics";
import type { AuditLogResource } from "@/types/auditLgs";
import LoadingSpinner from "@/components/loading-spinner";
import { useTranslation } from "@/context/i18n-context";

export default function RecentActivities() {
  const { t, locale } = useTranslation()
  const { data, isLoading } = useRecentActivities()
  const activities: AuditLogResource[] = data?.data || []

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
            {activities.map((activity) => {
              const { action, entity, user, user_id, created_at, metadata } = activity.attributes

              let icon = <FileText className="h-4 w-4 text-gray-600" />
              if (action === "CREATED") {
                icon = <UserPlus className="h-4 w-4 text-green-600" />
              } else if (action === "UPDATED") {
                icon = <PencilRulerIcon className="h-4 w-4 text-blue-600" />
              } else if (action === "DELETED") {
                icon = <TrashIcon className="h-4 w-4 text-red-600" />
              }

              const userName = user?.data?.attributes?.name || (user_id ? `#${user_id}` : "—")
              const actionLabel = t(`recent_activities.action.${action}`)
              const entityLabel = t(`recent_activities.entity.${entity}`)
              const metaName = metadata?.name as string | undefined

              return (
                <div key={activity.id} className="flex items-start space-x-3">
                  <div className="flex-shrink-0">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted">
                      {icon}
                    </div>
                  </div>
                  <div className="flex-1 space-y-0.5">
                    <p className="text-sm font-medium leading-snug">
                      {actionLabel} {entityLabel}
                      {metaName && (
                        <span className="font-normal text-muted-foreground">: {metaName}</span>
                      )}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {t("dashboard.recent_activities.by")} {userName}
                    </p>
                    <p className="text-xs text-muted-foreground">{created_at}</p>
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

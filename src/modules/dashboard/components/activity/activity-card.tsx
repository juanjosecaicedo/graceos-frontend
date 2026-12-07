"use client"

import Link from "next/link"
import { Skeleton } from "@/components/ui/skeleton"
import { useTranslation } from "@/context/i18n-context"
import { useRecentActivities } from "@/hooks/queries/useStatistics"
import { ActivityRow } from "./activity-row"

export function ActivityCard() {
  const { t, locale } = useTranslation()
  const { data, isLoading } = useRecentActivities()
  const activities = data?.data.slice(0, 5) ?? []

  return (
    <section className="flex min-w-0 flex-[1_1_300px] flex-col gap-4 rounded-[14px] border bg-card p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-[15px] font-semibold">{t("dashboard.activity.title")}</h2>
        <Link href={`/${locale}/audit-logs`} className="text-xs font-medium text-primary">{t("dashboard.activity.view_all")}</Link>
      </div>
      {isLoading ? (
        <Skeleton className="h-56 rounded-xl" />
      ) : activities.length === 0 ? (
        <p className="text-[13px] text-muted-foreground">{t("dashboard.recent_activities.empty_title")}</p>
      ) : (
        <ul className="flex flex-col gap-3.5">
          {activities.map((activity) => <ActivityRow key={activity.id} activity={activity} />)}
        </ul>
      )}
    </section>
  )
}

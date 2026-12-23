"use client"

import { Bell, BellRing, CheckCheck } from "lucide-react"
import { StatCard, StatCardsGrid } from "@/components/stats"
import { useTranslation } from "@/context/i18n-context"
import type { NotificationStats as NotificationStatsType } from "@/modules/notifications/types"

export default function NotificationStats({ stats }: { stats: NotificationStatsType }) {
  const { t } = useTranslation()

  return (
    <StatCardsGrid skeletonCount={3}>
      <StatCard
        icon={Bell}
        label={t("notifications.stats.total")}
        value={stats.total}
        note={t("notifications.history.title")}
      />
      <StatCard
        icon={BellRing}
        label={t("notifications.stats.unread")}
        value={stats.unread}
        tone={stats.unread > 0 ? "warning" : "default"}
        highlight={stats.unread > 0 ? t("notifications.stats.pending") : undefined}
        note={
          stats.unread === 1
            ? t("notifications.stats.pending_review_singular")
            : t("notifications.stats.pending_review", { count: stats.unread })
        }
      />
      <StatCard
        icon={CheckCheck}
        label={t("notifications.stats.read_rate")}
        value={`${stats.readRate}%`}
        tone="positive"
      />
    </StatCardsGrid>
  )
}

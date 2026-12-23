"use client"

import { AlertCircle, CheckCircle2, HeartHandshake, MessageSquareWarning } from "lucide-react"
import { StatCard, StatCardsGrid } from "@/components/stats"
import { useTranslation } from "@/context/i18n-context"
import { usePrayerRequestStatistics } from "../hooks/usePrayerWallQueries"

export function PrayerRequestsStats() {
  const { t } = useTranslation()
  const { data, isLoading } = usePrayerRequestStatistics()
  const stats = data?.data

  return (
    <StatCardsGrid isLoading={isLoading} skeletonCount={4}>
      <StatCard
        icon={HeartHandshake}
        label={t("prayer_requests.stats.active")}
        value={stats?.active ?? 0}
      />
      <StatCard
        icon={AlertCircle}
        label={t("prayer_requests.stats.urgent")}
        value={stats?.urgent ?? 0}
        tone={(stats?.urgent ?? 0) > 0 ? "negative" : "default"}
      />
      <StatCard
        icon={CheckCircle2}
        label={t("prayer_requests.stats.answered_this_month")}
        value={stats?.answered_this_month ?? 0}
        tone="positive"
      />
      <StatCard
        icon={MessageSquareWarning}
        label={t("prayer_requests.stats.pending_encouragements")}
        value={stats?.pending_encouragements ?? 0}
        tone={(stats?.pending_encouragements ?? 0) > 0 ? "warning" : "default"}
      />
    </StatCardsGrid>
  )
}

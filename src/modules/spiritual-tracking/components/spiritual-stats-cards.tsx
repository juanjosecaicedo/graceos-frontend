"use client"

import { Droplets, Heart, TrendingUp, Users } from "lucide-react"
import { StatCard, StatCardsGrid } from "@/components/stats"
import { useTranslation } from "@/context/i18n-context"
import { SPIRITUAL_MAX_SCORE } from "../utils/score-levels"

export interface SpiritualStatsSummary {
  total: number
  active: number
  baptized: number
  avgScore: number
  activePct: number
  baptizedPct: number
}

export function SpiritualStatsCards({
  stats,
  isLoading,
}: {
  stats: SpiritualStatsSummary
  isLoading: boolean
}) {
  const { t } = useTranslation()

  return (
    <StatCardsGrid isLoading={isLoading} skeletonCount={4}>
      <StatCard
        icon={Users}
        label={t("spiritual_tracking_page.stats.total_members")}
        value={stats.total}
        note={t("spiritual_tracking_page.stats.registered")}
      />
      <StatCard
        icon={Heart}
        label={t("spiritual_tracking_page.stats.active")}
        value={stats.active}
        highlight={`${stats.activePct}%`}
        tone="positive"
      />
      <StatCard
        icon={Droplets}
        label={t("spiritual_tracking_page.stats.baptized")}
        value={stats.baptized}
        highlight={`${stats.baptizedPct}%`}
      />
      <StatCard
        icon={TrendingUp}
        label={t("spiritual_tracking_page.stats.avg_score")}
        value={stats.avgScore.toFixed(1)}
        tone="warning"
        note={`/ ${SPIRITUAL_MAX_SCORE} ${t("spiritual_tracking_page.stats.pts")}`}
      />
    </StatCardsGrid>
  )
}

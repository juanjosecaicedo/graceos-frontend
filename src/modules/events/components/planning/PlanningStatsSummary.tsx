"use client"

import { AlertTriangle, CheckCircle2, Layers, Sparkles } from "lucide-react"
import { StatCard, StatCardsGrid } from "@/components/stats"
import { useTranslation } from "@/context/i18n-context"

interface Props {
  summary: {
    total_events: number
    draft_events: number
    active_events: number
    conflicts_count: number
  }
}

export function PlanningStatsSummary({ summary }: Props) {
  const { t } = useTranslation()
  const hasConflicts = summary.conflicts_count > 0

  return (
    <StatCardsGrid skeletonCount={4}>
      <StatCard
        icon={Layers}
        label={t("planning.kpi.total_events")}
        value={summary.total_events}
      />
      <StatCard
        icon={Sparkles}
        label={t("planning.kpi.draft_events")}
        value={summary.draft_events}
        tone={summary.draft_events > 0 ? "warning" : "default"}
      />
      <StatCard
        icon={CheckCircle2}
        label={t("planning.kpi.active_events")}
        value={summary.active_events}
      />
      <StatCard
        icon={AlertTriangle}
        label={t("planning.kpi.conflicts")}
        value={summary.conflicts_count}
        tone={hasConflicts ? "negative" : "positive"}
        highlight={hasConflicts ? t("planning.kpi.alert") : undefined}
        note={hasConflicts ? undefined : t("planning.kpi.no_conflicts")}
      />
    </StatCardsGrid>
  )
}

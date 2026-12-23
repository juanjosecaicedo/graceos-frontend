"use client"

import { AlertCircle, Clock, Palmtree, Stethoscope } from "lucide-react"
import { StatCard, StatCardsGrid } from "@/components/stats"
import { useTranslation } from "@/context/i18n-context"
import type { AbsenceStatistics } from "../types"

interface Props {
  stats?: AbsenceStatistics
  isLoading?: boolean
}

export function AbsenceStatsCards({ stats, isLoading }: Props) {
  const { t } = useTranslation()

  const vac = stats?.on_vacation_today ?? 0
  const ill = stats?.ill_today ?? 0
  const other = stats?.other_leave_today ?? 0
  const pending = stats?.pending_requests ?? 0

  return (
    <StatCardsGrid isLoading={isLoading} skeletonCount={4}>
      <StatCard
        icon={Palmtree}
        label={t("absences.stats.on_vacation_today")}
        value={vac}
        note={t("absences.stats.on_vacation_desc")}
      />
      <StatCard
        icon={Stethoscope}
        label={t("absences.stats.ill_today")}
        value={ill}
        tone={ill > 0 ? "negative" : "default"}
        note={t("absences.stats.ill_desc")}
      />
      <StatCard
        icon={Clock}
        label={t("absences.stats.other_leave_today")}
        value={other}
        note={t("absences.stats.other_desc")}
      />
      <StatCard
        icon={AlertCircle}
        label={t("absences.stats.pending_requests")}
        value={pending}
        tone={pending > 0 ? "warning" : "default"}
        highlight={pending > 0 ? t("absences.stats.requires_action") : t("absences.stats.up_to_date")}
        note={t("absences.stats.pending_desc")}
      />
    </StatCardsGrid>
  )
}

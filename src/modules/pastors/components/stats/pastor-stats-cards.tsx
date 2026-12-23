"use client"

import { BookOpen, FileText, UserCheck, Users } from "lucide-react"
import { StatCard, StatCardsGrid } from "@/components/stats"
import { useTranslation } from "@/context/i18n-context"
import { usePastors } from "@/modules/pastors/hooks/usePastorsQueries"

interface Props {
  churchId?: number
}

export function PastorStatsCards({ churchId }: Props) {
  const { t } = useTranslation()
  const { data, isLoading } = usePastors({ page: 1, perPage: 1, church_id: churchId })
  const meta = data?.meta

  const totalPastors = meta?.total_pastors ?? meta?.total ?? 0
  const activePastors = meta?.active_pastors ?? 0
  const activeContracts = meta?.active_contracts ?? 0
  const activePct = totalPastors > 0 ? Math.round((activePastors / totalPastors) * 100) : 0

  return (
    <StatCardsGrid isLoading={isLoading} skeletonCount={4}>
      <StatCard
        icon={BookOpen}
        label={t("pastors.stats.total_pastors")}
        value={totalPastors}
        note={t("pastors.stats.total_pastors_desc")}
      />
      <StatCard
        icon={UserCheck}
        label={t("pastors.stats.active")}
        value={activePastors}
        highlight={t("pastors.stats.active_badge", { percentage: activePct })}
        tone="positive"
        note={t("pastors.stats.active_desc")}
      />
      <StatCard
        icon={Users}
        label={t("pastors.stats.total_list")}
        value={meta?.total ?? 0}
        note={t("pastors.stats.total_list_desc")}
      />
      <StatCard
        icon={FileText}
        label={t("pastors.stats.active_contracts")}
        value={activeContracts}
        note={t("pastors.stats.active_contracts_desc")}
      />
    </StatCardsGrid>
  )
}

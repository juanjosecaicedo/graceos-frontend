"use client"

import { Sparkles, UserCheck, Users, UserX } from "lucide-react"
import { StatCard, StatCardsGrid } from "@/components/stats"
import { useTranslation } from "@/context/i18n-context"
import { useMemberStats } from "@/modules/members/hooks/useMembersQueries"

interface MemberStatsCardsProps {
  churchId?: number
}

export const MemberStatsCards = ({ churchId }: MemberStatsCardsProps) => {
  const { data, isLoading } = useMemberStats({ churchId })
  const { t } = useTranslation()

  const stats = data?.data
  const total = stats?.total_members || 0
  const active = stats?.active_members || 0
  const inactive = stats?.inactive_members || 0
  const newBelievers = stats?.new_believers || 0

  const activePct = total > 0 ? Math.round((active / total) * 100) : 0
  const inactivePct = total > 0 ? Math.round((inactive / total) * 100) : 0
  const newPct = total > 0 ? Math.round((newBelievers / total) * 100) : 0

  return (
    <StatCardsGrid isLoading={isLoading} skeletonCount={4}>
      <StatCard
        icon={Users}
        label={t("members.stats.total")}
        value={total}
        note={t("members.stats.total_desc")}
      />
      <StatCard
        icon={UserCheck}
        label={t("members.stats.active")}
        value={active}
        highlight={`${activePct}%`}
        tone="positive"
        note={t("members.stats.active_desc", { percentage: activePct })}
      />
      <StatCard
        icon={UserX}
        label={t("members.stats.inactive")}
        value={inactive}
        highlight={`${inactivePct}%`}
        tone={inactive > 0 ? "warning" : "default"}
        note={t("members.stats.inactive_desc")}
      />
      <StatCard
        icon={Sparkles}
        label={t("members.stats.new_believers")}
        value={newBelievers}
        highlight={`${newPct}%`}
        note={t("members.stats.new_believers_desc")}
      />
    </StatCardsGrid>
  )
}

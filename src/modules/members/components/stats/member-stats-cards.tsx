"use client"

import { Users, UserCheck, UserX, Sparkles } from "lucide-react"
import { useMemberStats } from "@/modules/members/hooks/useMembersQueries"
import { useTranslation } from "@/context/i18n-context"
import { MemberStatsSkeleton } from "./member-stats-skeleton"
import { MemberStatCardItem } from "./member-stat-card-item"

interface MemberStatsCardsProps {
  churchId?: number
}

export const MemberStatsCards = ({ churchId }: MemberStatsCardsProps) => {
  const { data, isLoading } = useMemberStats({ churchId })
  const { t } = useTranslation()

  if (isLoading) return <MemberStatsSkeleton />

  const stats = data?.data
  const total = stats?.total_members || 0
  const active = stats?.active_members || 0
  const inactive = stats?.inactive_members || 0
  const newBelievers = stats?.new_believers || 0

  const activePct = total > 0 ? Math.round((active / total) * 100) : 0
  const inactivePct = total > 0 ? Math.round((inactive / total) * 100) : 0
  const newPct = total > 0 ? Math.round((newBelievers / total) * 100) : 0

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <MemberStatCardItem
        title={t("members.stats.total")}
        icon={<Users className="size-4" />}
        value={total}
        badgeText="100%"
        badgeClass="bg-primary/5 text-primary border-primary/20"
        progressValue={100}
        description={t("members.stats.total_desc")}
        hoverBorderClass="hover:border-primary/30"
        iconBoxClass="bg-primary/10 text-primary border-primary/20"
      />
      <MemberStatCardItem
        title={t("members.stats.active")}
        icon={<UserCheck className="size-4" />}
        value={active}
        badgeText={`${activePct}%`}
        badgeClass="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25"
        progressValue={activePct}
        indicatorClass="bg-emerald-500"
        description={t("members.stats.active_desc", { percentage: activePct })}
        hoverBorderClass="hover:border-emerald-500/30"
        iconBoxClass="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
      />
      <MemberStatCardItem
        title={t("members.stats.inactive") || "Inactivos"}
        icon={<UserX className="size-4" />}
        value={inactive}
        badgeText={`${inactivePct}%`}
        badgeClass="bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/25"
        progressValue={inactivePct}
        indicatorClass="bg-amber-500"
        description={t("members.stats.inactive_desc") || "Miembros en estado inactivo"}
        hoverBorderClass="hover:border-amber-500/30"
        iconBoxClass="bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20"
      />
      <MemberStatCardItem
        title={t("members.stats.new_believers")}
        icon={<Sparkles className="size-4" />}
        value={newBelievers}
        badgeText={`${newPct}%`}
        badgeClass="bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/25"
        progressValue={newPct}
        indicatorClass="bg-purple-500"
        description={t("members.stats.new_believers_desc")}
        hoverBorderClass="hover:border-purple-500/30"
        iconBoxClass="bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20"
      />
    </div>
  )
}

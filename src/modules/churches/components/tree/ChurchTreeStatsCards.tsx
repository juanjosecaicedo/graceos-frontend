"use client"

import { Building2, GitFork, Globe2, Users } from "lucide-react"
import { StatCard, StatCardsGrid } from "@/components/stats"
import { useTranslation } from "@/context/i18n-context"

interface Props {
  stats: {
    totalNodes: number
    mainChurches: number
    childChurches: number
    missionFields: number
    totalMembers: number
  }
}

export function ChurchTreeStatsCards({ stats }: Props) {
  const { t } = useTranslation()

  return (
    <StatCardsGrid
      skeletonCount={5}
      className="@[860px]:grid-cols-[repeat(auto-fit,minmax(min(100%,165px),1fr))]"
    >
      <StatCard icon={Building2} label={t("churches.tree.stats.total_nodes")} value={stats.totalNodes} />
      <StatCard icon={Building2} label={t("churches.tree.stats.churches")} value={stats.mainChurches} />
      <StatCard icon={GitFork} label={t("churches.tree.stats.child_churches")} value={stats.childChurches} />
      <StatCard icon={Globe2} label={t("churches.tree.stats.mission_fields")} value={stats.missionFields} />
      <StatCard icon={Users} label={t("churches.tree.stats.total_members")} value={stats.totalMembers} />
    </StatCardsGrid>
  )
}

"use client"

import { Crown, TriangleAlert, UserCheck, Users } from "lucide-react"
import { StatCard, StatCardsGrid } from "@/components/stats"
import { useTranslation } from "@/context/i18n-context"
import { useTeamStatistics } from "@/modules/teams/hooks/useTeamsQueries"
import { pluralKey } from "@/modules/teams/utils/team-member"

interface Props {
  churchId?: number
  onShowWithoutLeader: () => void
}

export function TeamStatsCards({ churchId, onShowWithoutLeader }: Props) {
  const { t } = useTranslation()
  const { data, isLoading } = useTeamStatistics(churchId)
  const s = data?.data
  const shared = s ? s.assignments - s.people : 0
  const withoutLeader = s?.teams_without_leader ?? 0

  return (
    <StatCardsGrid isLoading={isLoading} skeletonCount={4}>
      <StatCard
        icon={Users}
        label={t("teams.stats.teams")}
        value={s?.total_teams ?? 0}
        note={t(pluralKey("teams.stats.teams_desc", s?.churches ?? 0), { count: s?.churches ?? 0 })}
      />
      <StatCard
        icon={UserCheck}
        label={t("teams.stats.people")}
        value={s?.people ?? 0}
        note={
          shared > 0
            ? t("teams.stats.people_desc_shared", { assignments: s?.assignments ?? 0, shared })
            : t("teams.stats.people_desc")
        }
      />
      <StatCard
        icon={Crown}
        label={t("teams.stats.leaders")}
        value={s?.leaders ?? 0}
        note={t("teams.stats.leaders_desc", { with: s?.teams_with_leader ?? 0, total: s?.total_teams ?? 0 })}
      />
      <StatCard
        icon={TriangleAlert}
        label={t("teams.stats.without_leader")}
        value={withoutLeader}
        tone={withoutLeader > 0 ? "warning" : "default"}
        action={
          withoutLeader > 0
            ? { label: t("teams.stats.show_without_leader"), onClick: onShowWithoutLeader }
            : undefined
        }
        note={withoutLeader > 0 ? undefined : t("teams.stats.all_have_leader")}
      />
    </StatCardsGrid>
  )
}

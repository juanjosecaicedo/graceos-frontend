"use client";

import { Users, UserCheck, Crown, TriangleAlert } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import { useTeamStatistics } from "@/modules/teams/hooks/useTeamsQueries";
import { pluralKey } from "@/modules/teams/utils/team-member";
import { TeamStatCard } from "./team-stat-card";

interface Props {
  churchId?: number;
  onShowWithoutLeader: () => void;
}

export function TeamStatsCards({ churchId, onShowWithoutLeader }: Props) {
  const { t } = useTranslation();
  const { data, isLoading } = useTeamStatistics(churchId);
  const s = data?.data;
  const shared = s ? s.assignments - s.people : 0;

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <TeamStatCard
        loading={isLoading} icon={Users} title={t("teams.stats.teams")} value={s?.total_teams}
        description={t(pluralKey("teams.stats.teams_desc", s?.churches ?? 0), { count: s?.churches ?? 0 })}
      />
      <TeamStatCard
        loading={isLoading} icon={UserCheck} title={t("teams.stats.people")} value={s?.people}
        description={shared > 0
          ? t("teams.stats.people_desc_shared", { assignments: s?.assignments ?? 0, shared })
          : t("teams.stats.people_desc")}
      />
      <TeamStatCard
        loading={isLoading} icon={Crown} title={t("teams.stats.leaders")} value={s?.leaders}
        description={t("teams.stats.leaders_desc", { with: s?.teams_with_leader ?? 0, total: s?.total_teams ?? 0 })}
      />
      <TeamStatCard
        loading={isLoading} icon={TriangleAlert} tone="warning" title={t("teams.stats.without_leader")}
        value={s?.teams_without_leader}
        action={s?.teams_without_leader ? { label: t("teams.stats.show_without_leader"), onClick: onShowWithoutLeader } : undefined}
        description={s?.teams_without_leader ? undefined : t("teams.stats.all_have_leader")}
      />
    </div>
  );
}

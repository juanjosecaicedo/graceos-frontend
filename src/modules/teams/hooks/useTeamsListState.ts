import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { useTranslation } from "@/context/i18n-context";
import { useTableUrlState } from "@/hooks/use-table-url-state";
import { useTeams } from "@/modules/teams/hooks/useTeamsQueries";
import { useTeamsMutations } from "@/modules/teams/hooks/useTeamsMutations";
import { getTeamColumns } from "@/modules/teams/components/team-columns";
import type { Filters, TeamResource } from "@/modules/teams/types";

const TEAMS_TABLE_SCHEMA = {
  church_id: { type: "number" },
  leader: { type: "string", allowedValues: ["without"] },
} as const;

export const useTeamsListState = () => {
  const { t } = useTranslation();
  const router = useRouter();
  const urlState = useTableUrlState({ schema: TEAMS_TABLE_SCHEMA, defaultPage: 1, defaultPageSize: 10 });
  const withoutLeader = urlState.filters.leader === "without";

  const filters: Filters = useMemo(() => ({
    search: urlState.search || undefined,
    church_id: urlState.filters.church_id,
    without_leader: withoutLeader || undefined,
    page: urlState.page,
    per_page: urlState.perPage,
  }), [urlState.search, urlState.filters.church_id, withoutLeader, urlState.page, urlState.perPage]);

  const { data, isLoading } = useTeams(filters);
  const { destroy } = useTeamsMutations();
  const columns = useMemo(() => getTeamColumns(t), [t]);

  return {
    t,
    urlState,
    columns,
    withoutLeader,
    teams: data?.data ?? [],
    totalItems: data?.meta?.total ?? 0,
    isLoading: isLoading || destroy.isPending,
    setWithoutLeader: (value: boolean) => urlState.setFilter("leader", value ? "without" : ""),
    openTeam: (team: TeamResource) => router.push(`/teams/${team.id}`),
    editTeam: (team: TeamResource) => router.push(`/teams/${team.id}/edit`),
    deleteTeam: async (id: string | number) => { await destroy.mutateAsync(String(id)); },
  };
};

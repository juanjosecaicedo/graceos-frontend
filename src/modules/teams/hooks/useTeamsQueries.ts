import { useInfiniteQuery, useQuery, UseQueryOptions } from "@tanstack/react-query"
import type { ApiError } from "@/types/Api"
import { teamApi } from "@/modules/teams/api-client/teams"
import { teamKeys } from "@/modules/teams/types/team-keys"
import type { Filters, TeamRosterFilters, TeamsCollection } from "@/modules/teams/types"

export const useTeams = (
  filters: Filters,
  options?: Omit<UseQueryOptions<TeamsCollection, ApiError>, 'queryKey'>
) => useQuery({
  queryKey: teamKeys.list(filters),
  queryFn: () => teamApi.index(filters),
  meta: { tags: ['teams', 'list'] },
  ...options,
})

export const useTeam = (id: string | number | undefined) => useQuery({
  queryKey: teamKeys.detail(id ?? ''),
  queryFn: () => teamApi.get(id!),
  enabled: !!id,
})

export const useTeamStatistics = (churchId?: number) => useQuery({
  queryKey: teamKeys.statistics(churchId),
  queryFn: () => teamApi.statistics(churchId),
})

export const useTeamRoster = (id: string | number, filters: TeamRosterFilters) => useInfiniteQuery({
  queryKey: teamKeys.roster(id, filters),
  queryFn: ({ pageParam }) => teamApi.roster(id, { ...filters, page: pageParam }),
  initialPageParam: 1,
  getNextPageParam: (last) => {
    const { current_page, last_page } = last.meta
    return current_page < last_page ? current_page + 1 : undefined
  },
})

export const useTeamMemberIds = (id: string | number, enabled: boolean) => useQuery({
  queryKey: teamKeys.memberIds(id),
  queryFn: () => teamApi.memberIds(id),
  enabled,
  select: (res) => new Set(res.data),
})

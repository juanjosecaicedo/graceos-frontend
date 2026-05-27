import { useQuery, UseQueryOptions } from "@tanstack/react-query"
import { ApiError } from "@/types/Api"
import { teamKeys } from "@/lib/cache/team-keys"
import { teamApi } from "@/modules/teams/api-client/teams"
import { MembersApi } from "@/modules/members/api-client/members"
import type { Filters, TeamsCollection } from "@/modules/teams/types"

export const useTeams = (
  filters: Filters,
  options?: Omit<UseQueryOptions<TeamsCollection, ApiError>, 'queryKey'>
) => {
  return useQuery({
    queryKey: teamKeys.list(filters),
    queryFn: () => teamApi.index(filters),
    meta: {
      tags: ['teams', 'list'],
      errorMessage: 'Error al cargar los equipos',
    },
    ...options,
  })
}

export const useAvailableTeamMembers = (
  teamId: number | null,
  churchId: number | null | undefined,
  enabled: boolean
) => {
  return useQuery({
    queryKey: teamKeys.availableMembers(churchId),
    queryFn: () => MembersApi.getAvailable(churchId),
    enabled: enabled && teamId != null,
  })
}

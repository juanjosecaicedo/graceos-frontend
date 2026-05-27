import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { ApiError, ApiCollection } from "@/types/Api";
import { MembersApi } from "@/modules/members/api-client/members";
import { MemberBirthdayAttributes } from "@/modules/members/types";
import { MemberResource, MembersCollection, Filters } from "@/modules/members/types/members";
import { MemberStats } from "@/modules/members/types/stats";

export const useMemberStats = (
  { churchId }: { churchId?: number },
  options?: Omit<UseQueryOptions<MemberStats, ApiError>, 'queryKey'>
) => {
  return useQuery({
    queryKey: ['members', 'stats', churchId],
    queryFn: () => MembersApi.getStats({ churchId }),
    meta: {
      tags: ['members', 'stats'],
      errorMessage: 'Error al obtener las estadísticas'
    },
    ...options,
  })
}

export const useMember = (
  id: string | number,
  options?: Omit<UseQueryOptions<{ data: MemberResource }, ApiError>, 'queryKey'>
) => {
  return useQuery({
    queryKey: ['members', 'show', id],
    queryFn: () => MembersApi.get(id),
    meta: {
      tags: ['members', 'show'],
      errorMessage: 'Error al obtener el miembro'
    },
    ...options,
  })
}

export const useMembers = (
  filters: Filters,
  options?: Omit<UseQueryOptions<MembersCollection, ApiError>, 'queryKey'>
) => {
  return useQuery({
    queryKey: ['members', 'index', filters],
    queryFn: () => MembersApi.index(filters),
    meta: {
      tags: ['members'],
      errorMessage: 'Error al obtener los miembros'
    },
    ...options,
  })
}

export const useBirthdays = (
  options?: Omit<UseQueryOptions<ApiCollection<MemberBirthdayAttributes>, ApiError>, 'queryKey'>
) => {
  return useQuery({
    queryKey: ['members-birthdays'],
    queryFn: () => MembersApi.getBirthdays(),
    meta: {
      tags: ['members', 'birthdays'],
      errorMessage: 'Error al obtener los cumpleaños del día'
    },
    ...options,
  })
}

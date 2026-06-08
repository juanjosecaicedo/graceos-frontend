import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { ApiError } from "@/types/Api";
import { MembersApi } from "@/modules/members/api-client/members";
import { VisitorFollowUpsCollection } from "@/modules/members/types/members";

export const useVisitorFollowUps = (
  memberId: string | number,
  options?: Omit<UseQueryOptions<VisitorFollowUpsCollection, ApiError>, 'queryKey'>
) => {
  return useQuery({
    queryKey: ['visitor-follow-ups', memberId],
    queryFn: () => MembersApi.getFollowUps(memberId),
    meta: {
      tags: ['visitor-follow-ups'],
      errorMessage: 'Error al obtener los seguimientos del visitante'
    },
    ...options,
  })
}

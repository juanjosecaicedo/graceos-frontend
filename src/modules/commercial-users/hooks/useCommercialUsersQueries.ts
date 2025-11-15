
import {useQuery, UseQueryOptions} from "@tanstack/react-query";
import {commercialUsersApi} from "@/modules/commercial-users/api-client/commercial-users";
import {ApiError} from "@/types/Api";
import {CommercialUser, Filters, Root} from "@/modules/commercial-users/types/commercial-users";

export const useCommercialUsersQuery = (
  filters: Filters,
  options?: Omit<UseQueryOptions<Root, ApiError>, 'queryKey'>
) => {
  return useQuery({
    queryKey: ['commercial-users', 'list', filters],
    queryFn: () => commercialUsersApi.index(filters),
    meta: {
      tags: ['commercial-users'],
      errorMessage: 'Error al obtener los usuarios comerciales'
    },
    ...options
  })
}

export const useCommercialUserQuery = (
  id: number | string,
  options?: Omit<UseQueryOptions<{ data: CommercialUser }, ApiError>, 'queryKey' | 'queryFn'>
) => {
  return useQuery({
    queryKey: ['commercial-users', id],
    queryFn: () => commercialUsersApi.get(id),
    enabled: Boolean(id),
    meta: {
      tags: ['commercial-users'],
      errorMessage: 'Error al obtener el usuario comercial'
    },
    ...options
  })
}
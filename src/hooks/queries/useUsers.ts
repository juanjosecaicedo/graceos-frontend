import {Filters, Root} from "@/types/users";
import {useQuery, UseQueryOptions} from "@tanstack/react-query";
import {ApiError} from "@/types/Api";
import {userKey} from "@/lib/cache/user-key";
import {userApi} from "@/lib/api/users";

export const useUsers = (
  filters: Filters,
  options?: Omit<UseQueryOptions<Root, ApiError>, 'queryKey'>
) => {
  return useQuery({
    queryKey: userKey.list(filters),
    queryFn: () => userApi.all(filters),
    meta: {
      tags: ['users', 'list'],
      errorMessage: 'Error al cargar los usuarios',
    },
    ...options,
  })
}
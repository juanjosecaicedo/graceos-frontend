import { Filters, UsersCollection } from "@/types/users"
import { useQuery, UseQueryOptions } from "@tanstack/react-query"
import { ApiError } from "@/types/Api"
import { userKeys } from "@/lib/cache/user-keys"
import { userApi } from "@/lib/api/users"

export const useUsers = (
  filters: Filters,
  options?: Omit<UseQueryOptions<UsersCollection, ApiError>, 'queryKey'>
) => {
  return useQuery({
    queryKey: userKeys.list(filters),
    queryFn: () => userApi.index(filters),
    meta: {
      tags: ['users', 'list'],
      errorMessage: 'Error al cargar los usuarios',
    },
    ...options,
  })
}

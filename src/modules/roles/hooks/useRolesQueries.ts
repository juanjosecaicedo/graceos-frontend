import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import type { RolesCollection, RoleFilters } from "@/modules/roles/types";
import type { ApiError } from "@/types/Api";
import { roleKeys } from "@/lib/cache/role-keys";
import { roleApi } from "@/modules/roles/api-client/roles";

export const useRoles = (
  filters: RoleFilters = {},
  options?: Omit<UseQueryOptions<RolesCollection, ApiError>, "queryKey">
) => {
  return useQuery({
    queryKey: roleKeys.list(filters),
    queryFn: () => roleApi.index(filters),
    meta: {
      tags: ["roles", "list"],
      errorMessage: "Error al cargar los roles",
    },
    ...options,
  });
};

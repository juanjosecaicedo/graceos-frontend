import { districtsApi } from "@/modules/districts/api-client/districts";
import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { DistrictsCollection, Filters } from "../types";
import { ApiError } from "@/types/Api";

export const useDistricts = (
  filters: Filters,
  options?: Omit<UseQueryOptions<DistrictsCollection, ApiError>, 'queryKey'>
) => {
  return useQuery({
    queryKey: ['districts', 'index', filters],
    queryFn: () => districtsApi.index(filters),
    meta: {
      tags: ['districts'],
      errorMessage: 'Error al obtener los distritos'
    },
    ...options
  })
}

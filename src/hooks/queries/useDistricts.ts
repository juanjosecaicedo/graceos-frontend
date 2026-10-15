import {Filters, Root} from "@/types/districts";
import {ApiError} from "@/types/Api";
import {useQuery, UseQueryOptions} from "@tanstack/react-query";
import {districtsApi} from "@/lib/api/districts";
import {districtKeys} from "@/lib/cache/districts-keys";

export const useDistricts = (
  filters: Filters,
  options?: Omit<UseQueryOptions<Root, ApiError>, 'queryKey' | 'queryFn'>
) => {
  return useQuery({
    queryKey: districtKeys.list(filters),
    queryFn: () => districtsApi.index(filters),
    meta: {
      tags: ['districts', 'list'],
      errorMessage: 'Error al cargar los distritos',
    },
    ...options,
  })
};
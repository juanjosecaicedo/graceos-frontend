import { useQuery, UseQueryOptions } from "@tanstack/react-query"
import { importsApi } from "../api-client/imports"
import { ImportEntity } from "../types"
import { ApiError } from "@/types/Api"

export const useImportEntities = (
  options?: Omit<UseQueryOptions<ImportEntity[], ApiError>, 'queryKey'>
) => {
  return useQuery({
    queryKey: ['imports', 'entities'],
    queryFn: () => importsApi.getEntities(),
    staleTime: 1000 * 60 * 10,
    ...options,
  })
}

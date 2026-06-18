import { useQuery, UseQueryOptions } from "@tanstack/react-query"
import { ApiError } from "@/types/Api"
import { PastorsApi } from "@/modules/pastors/api-client/pastors"
import {
  PastorResource,
  PastorsCollection,
  PastorFilters,
  ContractsCollection,
  ChurchHistoriesCollection,
} from "@/modules/pastors/types"

export const usePastors = (
  filters: PastorFilters,
  options?: Omit<UseQueryOptions<PastorsCollection, ApiError>, "queryKey">
) =>
  useQuery({
    queryKey: ["pastors", "index", filters],
    queryFn: () => PastorsApi.index(filters),
    ...options,
  })

export const usePastor = (
  id: string | number,
  options?: Omit<UseQueryOptions<PastorResource, ApiError>, "queryKey">
) =>
  useQuery({
    queryKey: ["pastors", "show", id],
    queryFn: () => PastorsApi.getById(id),
    enabled: !!id,
    ...options,
  })

export const usePastorContracts = (
  pastorId: string | number,
  options?: Omit<UseQueryOptions<ContractsCollection, ApiError>, "queryKey">
) =>
  useQuery({
    queryKey: ["pastors", pastorId, "contracts"],
    queryFn: () => PastorsApi.getContracts(pastorId),
    enabled: !!pastorId,
    ...options,
  })

export const usePastorChurchHistories = (
  pastorId: string | number,
  options?: Omit<UseQueryOptions<ChurchHistoriesCollection, ApiError>, "queryKey">
) =>
  useQuery({
    queryKey: ["pastors", pastorId, "church-histories"],
    queryFn: () => PastorsApi.getChurchHistories(pastorId),
    enabled: !!pastorId,
    ...options,
  })

"use client"

import { useQuery, type UseQueryOptions } from "@tanstack/react-query"
import { ContractsApi } from "../api-client/contracts"
import { ContractsCollection } from "../types"
import { ApiError } from "@/types/Api"

export const useContracts = (
  parentType: "pastors" | "employees",
  parentId: string | number,
  options?: Omit<UseQueryOptions<ContractsCollection, ApiError>, "queryKey">
) => {
  return useQuery<ContractsCollection, ApiError>({
    queryKey: [parentType, String(parentId), "contracts"],
    queryFn: () => ContractsApi.getContracts(parentType, parentId),
    enabled: !!parentId,
    ...options,
  })
}

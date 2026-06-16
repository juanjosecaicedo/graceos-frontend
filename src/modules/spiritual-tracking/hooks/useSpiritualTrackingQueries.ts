import { useQuery, UseQueryOptions } from "@tanstack/react-query"
import { ApiError } from "@/types/Api"
import { spiritualTrackingApi } from "../api-client/spiritual-tracking"
import { SpiritualTrackingCollection, SpiritualTrackingFilters } from "../types"

export const useSpiritualTracking = (
  filters: SpiritualTrackingFilters,
  options?: Omit<UseQueryOptions<SpiritualTrackingCollection, ApiError>, "queryKey">
) => {
  return useQuery({
    queryKey: ["spiritual-tracking", filters],
    queryFn: () => spiritualTrackingApi.index(filters),
    enabled: !!filters.church_id,
    meta: {
      errorMessage: "Error al obtener el seguimiento espiritual",
    },
    ...options,
  })
}

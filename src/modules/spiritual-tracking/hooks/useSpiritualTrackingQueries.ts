import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { ApiError } from "@/types/Api";
import { spiritualTrackingApi } from "../api-client/spiritual-tracking";
import type { SpiritualTrackingCollection, SpiritualTrackingFilters } from "../types";
import { spiritualTrackingKeys } from "../types/spiritual-tracking-keys";

export const useSpiritualTracking = (filters: SpiritualTrackingFilters) =>
  useQuery<SpiritualTrackingCollection, ApiError>({
    queryKey: spiritualTrackingKeys.list(filters),
    queryFn: () => spiritualTrackingApi.index(filters),
    enabled: Boolean(filters.church_id),
    placeholderData: keepPreviousData,
  });

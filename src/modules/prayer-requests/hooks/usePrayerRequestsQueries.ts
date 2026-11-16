import { useQuery } from "@tanstack/react-query";
import { prayerRequestsApi } from "../api-client/prayer-requests";
import { PrayerRequestFilters, prayerRequestKeys } from "../types";

export const usePrayerRequests = (filters: PrayerRequestFilters = {}) => {
  return useQuery({
    queryKey: prayerRequestKeys.list(filters),
    queryFn: () => prayerRequestsApi.index(filters),
    staleTime: 1000 * 60 * 2,
  });
};

export const usePrayerRequest = (id: string | number | undefined) => {
  return useQuery({
    queryKey: prayerRequestKeys.detail(id ?? ""),
    queryFn: () => prayerRequestsApi.get(id!),
    enabled: Boolean(id),
    staleTime: 1000 * 60 * 2,
  });
};

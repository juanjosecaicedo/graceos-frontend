import { useQuery } from "@tanstack/react-query";
import { readingPlansApi } from "../api-client/reading-plans";
import { ReadingPlanFilters, readingPlanKeys } from "../types";

export const useReadingPlans = (filters: ReadingPlanFilters = {}) => {
  return useQuery({
    queryKey: readingPlanKeys.list(filters),
    queryFn: () => readingPlansApi.index(filters),
    staleTime: 1000 * 60 * 2,
  });
};

export const useReadingPlan = (id: string | number | undefined) => {
  return useQuery({
    queryKey: readingPlanKeys.detail(id ?? ""),
    queryFn: () => readingPlansApi.get(id!),
    enabled: Boolean(id),
    staleTime: 1000 * 60 * 2,
  });
};

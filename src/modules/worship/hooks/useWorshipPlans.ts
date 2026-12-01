"use client";

import { useQuery } from "@tanstack/react-query";
import { worshipPlansApi } from "../api-client";
import { WorshipPlanFilters, worshipKeys } from "../types";

export function useWorshipPlans(filters: WorshipPlanFilters) {
  return useQuery({
    queryKey: worshipKeys.planList(filters),
    queryFn: () => worshipPlansApi.index(filters),
    enabled: Boolean(filters.church_id && filters.church_id > 0),
  });
}

export function useWorshipPlan(id: string | number | undefined) {
  return useQuery({
    queryKey: worshipKeys.planDetail(id ?? ""),
    queryFn: () => worshipPlansApi.get(id!),
    enabled: Boolean(id),
  });
}

export function useWorshipPlanSources(
  churchId: number,
  from?: string,
  to?: string,
  enabled = true,
) {
  return useQuery({
    queryKey: worshipKeys.planSources(churchId, from, to),
    queryFn: () => worshipPlansApi.getSources(churchId, from, to),
    enabled: churchId > 0 && enabled,
  });
}

export function useWorshipPlanAvailability(
  planId: string | number | undefined,
  enabled = true,
) {
  return useQuery({
    queryKey: worshipKeys.planAvailability(planId ?? ""),
    queryFn: () => worshipPlansApi.getAvailability(planId!),
    enabled: Boolean(planId) && enabled,
  });
}

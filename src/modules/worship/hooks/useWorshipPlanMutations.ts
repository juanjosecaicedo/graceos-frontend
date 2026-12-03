"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import { worshipPlansApi } from "../api-client";
import { StoreWorshipPlanPayload, worshipKeys } from "../types";

export function useWorshipPlanMutations(planId?: string | number) {
  const qc = useQueryClient();
  const { t } = useTranslation();

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: worshipKeys.plans() });
    if (planId) {
      qc.invalidateQueries({ queryKey: worshipKeys.planDetail(planId) });
      qc.invalidateQueries({ queryKey: worshipKeys.planAvailability(planId) });
    }
  };

  const createPlan = useMutation({
    mutationFn: (payload: StoreWorshipPlanPayload) => worshipPlansApi.create(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: worshipKeys.plans() });
      qc.invalidateQueries({ queryKey: worshipKeys.planSourcesAll() });
      toast.success(t("worship.toasts.plan_created"), { position: "top-right" });
    },
    onError: (e: Error) => toast.error(e.message, { position: "top-right" }),
  });

  const updatePlan = useMutation({
    mutationFn: ({ id, title, notes }: { id: string | number; title: string; notes?: string | null }) =>
      worshipPlansApi.patch(id, { title, notes }),
    onSuccess: () => {
      invalidate();
      toast.success(t("worship.toasts.plan_updated"), { position: "top-right" });
    },
    onError: (e: Error) => toast.error(e.message, { position: "top-right" }),
  });

  const publishPlan = useMutation({
    mutationFn: (id: string | number) => worshipPlansApi.publish(id),
    onSuccess: () => {
      invalidate();
      toast.success(t("worship.toasts.plan_published"), { position: "top-right" });
    },
    onError: (e: Error) => toast.error(e.message, { position: "top-right" }),
  });

  const deletePlan = useMutation({
    mutationFn: (id: string | number) => worshipPlansApi.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: worshipKeys.plans() });
      qc.invalidateQueries({ queryKey: worshipKeys.planSourcesAll() });
      toast.success(t("worship.toasts.plan_deleted"), { position: "top-right" });
    },
    onError: (e: Error) => toast.error(e.message, { position: "top-right" }),
  });

  return { createPlan, updatePlan, publishPlan, deletePlan };
}

"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import { worshipPlansApi } from "../api-client";
import { ReplaceWorshipSetlistItem, worshipKeys } from "../types";

export function useWorshipPlanDetailMutations(planId: string | number) {
  const qc = useQueryClient();
  const { t } = useTranslation();

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: worshipKeys.plans() });
    qc.invalidateQueries({ queryKey: worshipKeys.planDetail(planId) });
    qc.invalidateQueries({ queryKey: worshipKeys.planAvailability(planId) });
  };

  const replaceSetlist = useMutation({
    mutationFn: (items: ReplaceWorshipSetlistItem[]) =>
      worshipPlansApi.replaceSetlist(planId, items),
    onSuccess: () => {
      invalidate();
      toast.success(t("worship.toasts.setlist_saved"), { position: "top-right" });
    },
    onError: (e: Error) => toast.error(e.message, { position: "top-right" }),
  });

  const assignMember = useMutation({
    mutationFn: (payload: {
      member_id: number;
      worship_position_id: number;
      worship_team_id?: number | null;
      force?: boolean;
    }) => worshipPlansApi.assign(planId, payload),
    onSuccess: () => {
      invalidate();
      toast.success(t("worship.toasts.assignment_added"), { position: "top-right" });
    },
  });

  const removeAssignment = useMutation({
    mutationFn: (assignmentId: string | number) =>
      worshipPlansApi.removeAssignment(assignmentId),
    onSuccess: () => {
      invalidate();
      toast.success(t("worship.toasts.assignment_removed"), { position: "top-right" });
    },
    onError: (e: Error) => toast.error(e.message, { position: "top-right" }),
  });

  return { replaceSetlist, assignMember, removeAssignment };
}

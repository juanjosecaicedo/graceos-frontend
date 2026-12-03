"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import { worshipTemplatesApi } from "../api-client";
import {
  SaveWorshipReminderRulePayload,
  WorshipReminderRuleResource,
  worshipKeys,
} from "../types";
import { optimisticRemoveById } from "./optimistic-remove";

export function useWorshipReminderRuleMutations(churchId: number) {
  const qc = useQueryClient();
  const { t } = useTranslation();

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: worshipKeys.reminderRules(churchId) });
    qc.invalidateQueries({ queryKey: worshipKeys.templates(churchId) });
  };

  const createReminderRule = useMutation({
    mutationFn: (payload: SaveWorshipReminderRulePayload) =>
      worshipTemplatesApi.createReminderRule({ ...payload, church_id: churchId }),
    onSuccess: () => {
      invalidate();
      toast.success(t("worship.toasts.rule_saved"), { position: "top-right" });
    },
    onError: (e: Error) => toast.error(e.message, { position: "top-right" }),
  });

  const updateReminderRule = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string | number;
      payload: Partial<SaveWorshipReminderRulePayload>;
    }) => worshipTemplatesApi.updateReminderRule(id, payload),
    onSuccess: () => {
      invalidate();
      toast.success(t("worship.toasts.rule_saved"), { position: "top-right" });
    },
    onError: (e: Error) => toast.error(e.message, { position: "top-right" }),
  });

  const deleteReminderRule = useMutation({
    mutationFn: (id: string | number) => worshipTemplatesApi.deleteReminderRule(id),
    onMutate: (id) =>
      optimisticRemoveById<WorshipReminderRuleResource>(
        qc,
        worshipKeys.reminderRules(churchId),
        id,
      ),
    onSuccess: () => {
      invalidate();
      toast.success(t("worship.toasts.rule_deleted"), { position: "top-right" });
    },
    onError: (e: Error, _id, ctx) => {
      if (ctx?.prev) qc.setQueryData(worshipKeys.reminderRules(churchId), ctx.prev);
      toast.error(e.message, { position: "top-right" });
    },
  });

  return { createReminderRule, updateReminderRule, deleteReminderRule };
}

"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useTranslation } from "@/context/i18n-context";
import { worshipTemplatesApi } from "../api-client";
import { SaveWorshipReminderRulePayload, worshipKeys } from "../types";

export function useWorshipReminderRuleMutations(churchId: number) {
  const qc = useQueryClient();
  const { t } = useTranslation();

  const createReminderRule = useMutation({
    mutationFn: (payload: SaveWorshipReminderRulePayload) =>
      worshipTemplatesApi.createReminderRule({ ...payload, church_id: churchId }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: worshipKeys.reminderRules(churchId) });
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
      qc.invalidateQueries({ queryKey: worshipKeys.reminderRules(churchId) });
      toast.success(t("worship.toasts.rule_saved"), { position: "top-right" });
    },
    onError: (e: Error) => toast.error(e.message, { position: "top-right" }),
  });

  const deleteReminderRule = useMutation({
    mutationFn: (id: string | number) => worshipTemplatesApi.deleteReminderRule(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: worshipKeys.reminderRules(churchId) });
      toast.success(t("worship.toasts.rule_deleted"), { position: "top-right" });
    },
    onError: (e: Error) => toast.error(e.message, { position: "top-right" }),
  });

  return { createReminderRule, updateReminderRule, deleteReminderRule };
}

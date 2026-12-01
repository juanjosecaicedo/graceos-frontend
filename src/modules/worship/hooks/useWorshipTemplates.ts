import { useQuery } from "@tanstack/react-query";
import { worshipTemplatesApi } from "../api-client";
import { worshipKeys } from "../types";

export function useWorshipTemplates(churchId: number, enabled = true) {
  return useQuery({
    queryKey: worshipKeys.templates(churchId),
    queryFn: () => worshipTemplatesApi.getTemplates(churchId),
    enabled: churchId > 0 && enabled,
  });
}

export function useWorshipTemplate(id: string | number | undefined) {
  return useQuery({
    queryKey: worshipKeys.templateDetail(id ?? ""),
    queryFn: () => worshipTemplatesApi.getTemplate(id!),
    enabled: Boolean(id),
  });
}

export function useWorshipReminderRules(churchId: number, enabled = true) {
  return useQuery({
    queryKey: worshipKeys.reminderRules(churchId),
    queryFn: () => worshipTemplatesApi.getReminderRules(churchId),
    enabled: churchId > 0 && enabled,
  });
}

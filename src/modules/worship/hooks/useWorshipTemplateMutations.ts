"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import { worshipTemplatesApi } from "../api-client";
import { SaveWorshipTemplatePayload, WorshipTemplateResource, worshipKeys } from "../types";
import { optimisticRemoveById } from "./optimistic-remove";

export function useWorshipTemplateMutations(churchId: number) {
  const qc = useQueryClient();
  const { t } = useTranslation();

  const createTemplate = useMutation({
    mutationFn: (payload: SaveWorshipTemplatePayload) =>
      worshipTemplatesApi.createTemplate({ ...payload, church_id: churchId }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: worshipKeys.templates(churchId) });
      toast.success(t("worship.toasts.template_saved"), { position: "top-right" });
    },
    onError: (e: Error) => toast.error(e.message, { position: "top-right" }),
  });

  const updateTemplate = useMutation({
    mutationFn: ({ id, payload }: { id: string | number; payload: SaveWorshipTemplatePayload }) =>
      worshipTemplatesApi.updateTemplate(id, payload),
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: worshipKeys.templates(churchId) });
      qc.invalidateQueries({ queryKey: worshipKeys.templateDetail(vars.id) });
      toast.success(t("worship.toasts.template_saved"), { position: "top-right" });
    },
    onError: (e: Error) => toast.error(e.message, { position: "top-right" }),
  });

  const deleteTemplate = useMutation({
    mutationFn: (id: string | number) => worshipTemplatesApi.deleteTemplate(id),
    onMutate: (id) =>
      optimisticRemoveById<WorshipTemplateResource>(qc, worshipKeys.templates(churchId), id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: worshipKeys.templates(churchId) });
      toast.success(t("worship.toasts.template_deleted"), { position: "top-right" });
    },
    onError: (e: Error, _id, ctx) => {
      if (ctx?.prev) qc.setQueryData(worshipKeys.templates(churchId), ctx.prev);
      toast.error(e.message, { position: "top-right" });
    },
  });

  const createPlanFromTemplate = useMutation({
    mutationFn: ({
      templateId,
      payload,
    }: {
      templateId: string | number;
      payload: {
        event_id?: number | null;
        service_id?: number | null;
        date?: string | null;
        title?: string | null;
        notes?: string | null;
      };
    }) => worshipTemplatesApi.createPlanFromTemplate(templateId, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: worshipKeys.plans() });
      qc.invalidateQueries({ queryKey: worshipKeys.planSourcesAll() });
      toast.success(t("worship.toasts.plan_created"), { position: "top-right" });
    },
    onError: (e: Error) => toast.error(e.message, { position: "top-right" }),
  });

  return { createTemplate, updateTemplate, deleteTemplate, createPlanFromTemplate };
}

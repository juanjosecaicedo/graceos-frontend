"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { ChurchApi } from "../api-client/church";
import { useTranslation } from "@/context/i18n-context";
import { churchKeys } from "../types/church-keys";

export function useSaveChurchMetasMutation() {
  const qc = useQueryClient();
  const { t } = useTranslation();
  return useMutation({
    mutationKey: ["churches", "meta", "save"],
    mutationFn: ({ churchId, metas }: { churchId: number | string; metas: Record<string, string> }) =>
      ChurchApi.saveMetas(churchId, metas),
    onSuccess: async (_data, variables) => {
      toast.success(t("churches.messages.config_save_success"));
      await qc.invalidateQueries({ queryKey: churchKeys.meta(variables.churchId) });
    },
  });
}

export function useDeleteChurchMetaMutation() {
  const qc = useQueryClient();
  const { t } = useTranslation();
  return useMutation({
    mutationKey: ["churches", "meta", "delete"],
    mutationFn: ({ churchId, key }: { churchId: number | string; key: string }) =>
      ChurchApi.deleteMeta(churchId, key),
    onSuccess: async (_data, variables) => {
      toast.success(t("churches.messages.config_save_success"));
      await qc.invalidateQueries({ queryKey: churchKeys.meta(variables.churchId) });
    },
  });
}

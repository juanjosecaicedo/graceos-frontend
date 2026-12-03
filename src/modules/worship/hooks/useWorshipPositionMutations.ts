"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import { worshipSettingsApi } from "../api-client";
import { SaveWorshipPositionPayload, WorshipPositionResource, worshipKeys } from "../types";
import { optimisticRemoveById } from "./optimistic-remove";

export function useWorshipPositionMutations(churchId: number) {
  const qc = useQueryClient();
  const { t } = useTranslation();
  const onErr = (e: Error) => toast.error(e.message, { position: "top-right" });
  const invalidate = () => {
    qc.invalidateQueries({ queryKey: worshipKeys.positions(churchId) });
    qc.invalidateQueries({ queryKey: worshipKeys.templates(churchId) });
  };

  const createPosition = useMutation({
    mutationFn: (payload: SaveWorshipPositionPayload) =>
      worshipSettingsApi.createPosition({ ...payload, church_id: churchId }),
    onSuccess: () => {
      invalidate();
      toast.success(t("worship.toasts.position_saved"), { position: "top-right" });
    },
    onError: onErr,
  });

  const updatePosition = useMutation({
    mutationFn: ({ id, payload }: { id: string | number; payload: Partial<SaveWorshipPositionPayload> }) =>
      worshipSettingsApi.updatePosition(id, payload),
    onSuccess: () => {
      invalidate();
      toast.success(t("worship.toasts.position_saved"), { position: "top-right" });
    },
    onError: onErr,
  });

  const deletePosition = useMutation({
    mutationFn: (id: string | number) => worshipSettingsApi.deletePosition(id),
    onMutate: (id) =>
      optimisticRemoveById<WorshipPositionResource>(qc, worshipKeys.positions(churchId), id),
    onSuccess: () => {
      invalidate();
      toast.success(t("worship.toasts.position_deleted"), { position: "top-right" });
    },
    onError: (e: Error, _id, ctx) => {
      if (ctx?.prev) qc.setQueryData(worshipKeys.positions(churchId), ctx.prev);
      onErr(e);
    },
  });

  return { createPosition, updatePosition, deletePosition };
}

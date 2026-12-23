import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import { ApiError } from "@/types/Api";
import { stickerPacksApi } from "../api-client/stickers";
import {
  CreateStickerData, CreateStickerPackData, StickerItem, StickerPackResource, UpdateStickerPackData, stickerPackKeys,
} from "../types";

export const useStickerPacksMutations = () => {
  const qc = useQueryClient();
  const { t } = useTranslation();
  const invalidate = (id?: string | number) => {
    if (id !== undefined) qc.invalidateQueries({ queryKey: stickerPackKeys.detail(id) });
    qc.invalidateQueries({ queryKey: stickerPackKeys.lists() });
    qc.invalidateQueries({ queryKey: ["chat", "stickers"] });
  };
  const fail = (key: string) => (e: ApiError) => toast.error(t(key), { description: e.message });

  const create = useMutation<{ data: StickerPackResource }, ApiError, CreateStickerPackData>({
    mutationFn: (d) => stickerPacksApi.create(d),
    onError: fail("stickers.messages.create_error"),
    onSuccess: () => { toast.success(t("stickers.messages.create_success")); invalidate(); },
  });
  const update = useMutation<{ data: StickerPackResource }, ApiError, { id: string | number } & UpdateStickerPackData>({
    mutationFn: ({ id, ...d }) => stickerPacksApi.patch(id, d),
    onError: fail("stickers.messages.update_error"),
    onSuccess: (_r, v) => { toast.success(t("stickers.messages.update_success")); invalidate(v.id); },
  });
  const destroy = useMutation<void, ApiError, string | number>({
    mutationFn: (id) => stickerPacksApi.delete(id),
    onError: fail("stickers.messages.delete_error"),
    onSuccess: () => { toast.success(t("stickers.messages.delete_success")); invalidate(); },
  });
  const addSticker = useMutation<{ data: StickerItem }, ApiError, { packId: string | number } & CreateStickerData>({
    mutationFn: ({ packId, ...d }) => stickerPacksApi.addSticker(packId, d),
    onError: fail("stickers.messages.sticker_add_error"),
    onSuccess: (_r, v) => { toast.success(t("stickers.messages.sticker_added")); invalidate(v.packId); },
  });
  const removeSticker = useMutation<void, ApiError, { packId: string | number; stickerId: number }>({
    mutationFn: ({ stickerId }) => stickerPacksApi.removeSticker(stickerId),
    onError: fail("stickers.messages.sticker_remove_error"),
    onSuccess: (_r, v) => { toast.success(t("stickers.messages.sticker_removed")); invalidate(v.packId); },
  });

  return { create, update, destroy, addSticker, removeSticker };
};

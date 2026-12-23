import { useQuery } from "@tanstack/react-query";
import { stickerPacksApi } from "../api-client/stickers";
import { StickerPackFilters, stickerPackKeys } from "../types";

export const useStickerPacks = (filters: StickerPackFilters = {}) =>
  useQuery({ queryKey: stickerPackKeys.list(filters), queryFn: () => stickerPacksApi.index(filters), staleTime: 60000 });

export const useStickerPack = (id: string | number | undefined) =>
  useQuery({
    queryKey: stickerPackKeys.detail(id ?? ""),
    queryFn: () => stickerPacksApi.get(id!),
    enabled: Boolean(id),
  });

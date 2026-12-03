import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { dailyVerseFallbackVersesApi } from "../api-client/fallback-verses";
import { dailyVerseKeys } from "../types/daily-verse-keys";
import type { FallbackVerseInput } from "../types";

export function useFallbackVerses(filters: Record<string, unknown> = {}) {
  return useQuery({
    queryKey: dailyVerseKeys.fallbacks(filters),
    queryFn: () => dailyVerseFallbackVersesApi.index(filters),
  });
}

export function useFallbackVerse(id: string | number, enabled = true) {
  return useQuery({
    queryKey: dailyVerseKeys.fallbackDetail(id),
    queryFn: () => dailyVerseFallbackVersesApi.get(id),
    enabled: Boolean(id) && enabled,
  });
}

export function useFallbackVerseMutations() {
  const queryClient = useQueryClient();

  const invalidate = (id?: string | number) => {
    queryClient.invalidateQueries({ queryKey: ["daily-verses", "fallbacks"] });
    if (id !== undefined) {
      queryClient.invalidateQueries({ queryKey: dailyVerseKeys.fallbackDetail(id) });
    }
  };

  const create = useMutation({
    mutationFn: (payload: FallbackVerseInput) =>
      dailyVerseFallbackVersesApi.create(payload),
    onSuccess: (res) => {
      invalidate();
      if (res.message) toast.success(res.message, { position: "top-right" });
    },
    onError: (e: Error) => toast.error(e.message, { position: "top-right" }),
  });

  const update = useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string | number;
      data: Partial<FallbackVerseInput>;
    }) => dailyVerseFallbackVersesApi.update(id, data),
    onSuccess: (res, vars) => {
      invalidate(vars.id);
      if (res.message) toast.success(res.message, { position: "top-right" });
    },
    onError: (e: Error) => toast.error(e.message, { position: "top-right" }),
  });

  const remove = useMutation({
    mutationFn: (id: string | number) => dailyVerseFallbackVersesApi.delete(id),
    onSuccess: () => {
      invalidate();
    },
    onError: (e: Error) => toast.error(e.message, { position: "top-right" }),
  });

  return { create, update, remove };
}


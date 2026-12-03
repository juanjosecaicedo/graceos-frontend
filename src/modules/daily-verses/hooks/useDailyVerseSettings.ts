import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { churchKeys } from "@/modules/churches/types/church-keys";
import {
  churchDailyVerseToggleApi,
  dailyVerseSettingsApi,
  platformTimezonesApi,
} from "../api-client/settings";
import { dailyVerseKeys } from "../types/daily-verse-keys";
import type { DailyVerseSettings } from "../types";

export function useDailyVerseSettings() {
  return useQuery({
    queryKey: dailyVerseKeys.settings(),
    queryFn: () => dailyVerseSettingsApi.getSettings(),
  });
}

export function usePlatformTimezones() {
  return useQuery({
    queryKey: ["platform", "timezones"],
    queryFn: () => platformTimezonesApi.list(),
    staleTime: Infinity,
  });
}

export function useUpdateDailyVerseSettings() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: Partial<DailyVerseSettings>) =>
      dailyVerseSettingsApi.updateSettings(payload),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: dailyVerseKeys.settings() });
      toast.success(res.message, { position: "top-right" });
    },
    onError: (error: Error) => {
      toast.error(error.message, { position: "top-right" });
    },
  });
}

export function useToggleChurchDailyVerse() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      churchId,
      enabled,
    }: {
      churchId: string | number;
      enabled: boolean;
    }) => churchDailyVerseToggleApi.toggle(churchId, enabled),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: churchKeys.all });
    },
    onError: (error: Error) => {
      toast.error(error.message, { position: "top-right" });
    },
  });
}


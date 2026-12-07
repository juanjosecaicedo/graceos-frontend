import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import { ApiError } from "@/types/Api";
import { dailyChallengeGameApi } from "../api-client/daily-challenge-game";
import { BadgeKey, BadgesResponse, MissionsResponse, UpdateMissionData, dailyChallengeKeys } from "../types";

/** Tunes missions and shows or hides badges, updating the tables at once. */
export const useChallengeGameMutations = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const updateMission = useMutation<unknown, ApiError, { id: number } & UpdateMissionData, { previous?: MissionsResponse }>({
    mutationFn: ({ id, ...data }) => dailyChallengeGameApi.updateMission(id, data),
    onMutate: async ({ id, ...data }) => {
      await queryClient.cancelQueries({ queryKey: dailyChallengeKeys.missions() });
      const previous = queryClient.getQueryData<MissionsResponse>(dailyChallengeKeys.missions());
      queryClient.setQueryData<MissionsResponse>(dailyChallengeKeys.missions(), (old) =>
        old ? { ...old, data: old.data.map((m) => (m.id === id ? { ...m, ...data } : m)) } : old,
      );
      return { previous };
    },
    onError: (e, _vars, context) => {
      queryClient.setQueryData(dailyChallengeKeys.missions(), context?.previous);
      toast.error(t("daily_challenges.game.messages.mission_error"), { description: e.message });
    },
    onSuccess: () => toast.success(t("daily_challenges.game.messages.mission_saved")),
    onSettled: () => queryClient.invalidateQueries({ queryKey: dailyChallengeKeys.missions() }),
  });

  const toggleBadge = useMutation<unknown, ApiError, { badge: BadgeKey; enabled: boolean }, { previous?: BadgesResponse }>({
    mutationFn: ({ badge, enabled }) => dailyChallengeGameApi.updateBadge(badge, enabled),
    onMutate: async ({ badge, enabled }) => {
      await queryClient.cancelQueries({ queryKey: dailyChallengeKeys.badges() });
      const previous = queryClient.getQueryData<BadgesResponse>(dailyChallengeKeys.badges());
      queryClient.setQueryData<BadgesResponse>(dailyChallengeKeys.badges(), (old) =>
        old ? { ...old, data: old.data.map((b) => (b.badge === badge ? { ...b, enabled } : b)) } : old,
      );
      return { previous };
    },
    onError: (e, _vars, context) => {
      queryClient.setQueryData(dailyChallengeKeys.badges(), context?.previous);
      toast.error(t("daily_challenges.game.messages.badge_error"), { description: e.message });
    },
    onSuccess: () => toast.success(t("daily_challenges.game.messages.badge_saved")),
    onSettled: () => queryClient.invalidateQueries({ queryKey: dailyChallengeKeys.badges() }),
  });

  return { updateMission, toggleBadge };
};

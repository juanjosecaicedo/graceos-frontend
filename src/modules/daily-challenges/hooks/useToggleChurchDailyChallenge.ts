import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { BaseApi } from "@/lib/api/baseApi";
import { churchKeys } from "@/modules/churches/types/church-keys";

class ChurchDailyChallengeToggleApi extends BaseApi {
  constructor() {
    super("/api/churches");
  }

  toggle(churchId: string | number, enabled: boolean) {
    return this.request(`/${churchId}/daily-challenge`, {
      method: "PATCH",
      body: JSON.stringify({ daily_challenge_enabled: enabled }),
    });
  }
}

const toggleApi = new ChurchDailyChallengeToggleApi();

/** Turns the daily challenge on or off for one church. */
export function useToggleChurchDailyChallenge() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ churchId, enabled }: { churchId: string | number; enabled: boolean }) =>
      toggleApi.toggle(churchId, enabled),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: churchKeys.all }),
    onError: (error: Error) => toast.error(error.message, { position: "top-right" }),
  });
}

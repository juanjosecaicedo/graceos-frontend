import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { BaseApi } from "@/lib/api/baseApi";
import { churchKeys } from "@/modules/churches/types/church-keys";

/** The daily challenge for its members, and whether they play with the rest of the network. */
export type ChurchChallengeFlag = "daily_challenge_enabled" | "daily_challenge_network";

class ChurchDailyChallengeToggleApi extends BaseApi {
  constructor() {
    super("/api/churches");
  }

  toggle(churchId: string | number, field: ChurchChallengeFlag, value: boolean) {
    return this.request(`/${churchId}/daily-challenge`, {
      method: "PATCH",
      body: JSON.stringify({ [field]: value }),
    });
  }
}

const toggleApi = new ChurchDailyChallengeToggleApi();

/** Turns the daily challenge, or the church's place in the network, on or off. */
export function useToggleChurchDailyChallenge() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ churchId, field, value }: { churchId: string | number; field: ChurchChallengeFlag; value: boolean }) =>
      toggleApi.toggle(churchId, field, value),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: churchKeys.all }),
    onError: (error: Error) => toast.error(error.message, { position: "top-right" }),
  });
}

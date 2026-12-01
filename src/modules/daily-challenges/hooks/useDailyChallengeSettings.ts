import { useQuery } from "@tanstack/react-query";
import { useSaveSettings } from "@/modules/settings/hooks/useSaveSettings";
import { DailyChallengeConfiguration, dailyChallengeKeys } from "../types";

export const DAILY_CHALLENGE_DEFAULTS: DailyChallengeConfiguration = {
  daily_challenge_enabled: true,
  daily_challenge_max_per_day: 1,
  daily_challenge_ranking_visible: true,
  daily_challenge_past_mode: "practice",
  daily_challenge_reminders_enabled: true,
  daily_challenge_reminder_time: "07:00",
  daily_challenge_streak_reminder_time: "19:00",
  daily_challenge_points_participation: 2,
  daily_challenge_points_easy: 10,
  daily_challenge_points_medium: 15,
  daily_challenge_points_hard: 20,
  daily_challenge_streak_bonus_points: 10,
  daily_challenge_streak_bonus_every: 7,
};

const KEYS = Object.keys(DAILY_CHALLENGE_DEFAULTS) as (keyof DailyChallengeConfiguration)[];

const toBool = (value: unknown, fallback: boolean) =>
  value === undefined || value === null ? fallback : value === true || value === "true" || value === 1 || value === "1";

function normalize(raw: Record<string, unknown>): DailyChallengeConfiguration {
  const result = { ...DAILY_CHALLENGE_DEFAULTS } as Record<string, unknown>;
  for (const key of KEYS) {
    const fallback = DAILY_CHALLENGE_DEFAULTS[key];
    const value = raw[key];
    if (typeof fallback === "boolean") result[key] = toBool(value, fallback);
    else if (typeof fallback === "number") result[key] = value === undefined || value === null ? fallback : Number(value);
    else result[key] = (value as string | undefined) ?? fallback;
  }
  return result as DailyChallengeConfiguration;
}

/** System-wide daily challenge settings, stored in Laravel's configuration table. */
export function useDailyChallengeSettings() {
  const query = useQuery<DailyChallengeConfiguration>({
    queryKey: dailyChallengeKeys.settings(),
    queryFn: async () => {
      const res = await fetch(`/api/settings?keys=${KEYS.join(",")}`);
      if (!res.ok) throw new Error(res.statusText);
      const json = await res.json();
      return normalize(json.data ?? {});
    },
  });

  const save = useSaveSettings<DailyChallengeConfiguration>(
    dailyChallengeKeys.settings(),
    "daily_challenges.settings.saved_description",
  );

  return {
    settings: query.data ?? DAILY_CHALLENGE_DEFAULTS,
    isLoading: query.isLoading,
    isSaving: save.isPending,
    saveSettings: save.mutateAsync,
  };
}

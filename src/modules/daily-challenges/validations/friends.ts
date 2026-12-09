import { z } from "zod";

type TFn = (key: string, params?: Record<string, string | number>) => string;

const int = (t: TFn, min: number, max: number) =>
  z.number({ error: t("daily_challenges.friends.validation.number") })
    .int(t("daily_challenges.friends.validation.number"))
    .min(min, t("daily_challenges.friends.validation.range", { min, max }))
    .max(max, t("daily_challenges.friends.validation.range", { min, max }));

/** Rules of friend challenges, saved in the system configuration. */
export const createFriendRulesSchema = (t: TFn) =>
  z
    .object({
      daily_challenge_friends_enabled: z.boolean(),
      daily_challenge_friends_network: z.boolean(),
      daily_challenge_friends_approval: z.boolean(),
      daily_challenge_friends_max_created: int(t, 1, 10),
      daily_challenge_friends_max_joined: int(t, 1, 20),
      daily_challenge_friends_min_days: int(t, 1, 30),
      daily_challenge_friends_max_days: int(t, 1, 90),
      daily_challenge_friends_team_max: int(t, 2, 20),
      daily_challenge_friends_bonus: int(t, 0, 50),
    })
    .refine((v) => v.daily_challenge_friends_max_days >= v.daily_challenge_friends_min_days, {
      path: ["daily_challenge_friends_max_days"],
      message: t("daily_challenges.friends.validation.days_order"),
    });

export type FriendRulesValues = z.infer<ReturnType<typeof createFriendRulesSchema>>;

/** New name for a reported challenge or team. */
export const createRenameSchema = (t: TFn, max: number) =>
  z.object({
    name: z.string().trim()
      .min(2, t("daily_challenges.friends.validation.name_min"))
      .max(max, t("daily_challenges.friends.validation.name_max", { max })),
  });

export type RenameValues = z.infer<ReturnType<typeof createRenameSchema>>;

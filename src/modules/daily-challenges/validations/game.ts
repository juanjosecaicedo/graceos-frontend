import { z } from "zod";

type TFn = (key: string, params?: Record<string, string | number>) => string;

/** One inline edit of a mission: its target (an hour for "early") or reward. */
export const createMissionPatchSchema = (t: TFn, isHour: boolean) =>
  z.object({
    target: z
      .number()
      .int()
      .min(1, t("daily_challenges.game.validation.target_min"))
      .max(isHour ? 23 : 100, t("daily_challenges.game.validation.target_max", { max: isHour ? 23 : 100 }))
      .optional(),
    reward_points: z
      .number()
      .int()
      .min(0, t("daily_challenges.game.validation.reward_range"))
      .max(500, t("daily_challenges.game.validation.reward_range"))
      .optional(),
  });

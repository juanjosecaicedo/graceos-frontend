import { z } from "zod";

type TFn = (key: string, params?: Record<string, string | number>) => string;

const DATE = /^\d{4}-\d{2}-\d{2}$/;

export const createCompetitionSchema = (t: TFn) =>
  z
    .object({
      church_id: z.number({ message: t("daily_challenges.competitions.validation.church_required") }).int().positive(),
      name: z
        .string()
        .trim()
        .min(3, t("daily_challenges.competitions.validation.name_min"))
        .max(120, t("daily_challenges.competitions.validation.name_max")),
      starts_on: z.string().regex(DATE, t("daily_challenges.competitions.validation.date_required")),
      ends_on: z.string().regex(DATE, t("daily_challenges.competitions.validation.date_required")),
      scoring: z.enum(["average", "total"]),
      prize: z.string().max(255, t("daily_challenges.competitions.validation.prize_max")),
      quorum_percent: z
        .number()
        .int()
        .min(1, t("daily_challenges.competitions.validation.quorum_range"))
        .max(100, t("daily_challenges.competitions.validation.quorum_range")),
      all_groups: z.boolean(),
      small_group_ids: z.array(z.number().int().positive()),
      notify_members: z.boolean(),
    })
    .refine((v) => v.ends_on >= v.starts_on, {
      path: ["ends_on"],
      message: t("daily_challenges.competitions.validation.ends_after_start"),
    })
    .refine((v) => v.all_groups || v.small_group_ids.length >= 2, {
      path: ["small_group_ids"],
      message: t("daily_challenges.competitions.validation.groups_min"),
    });

export type CompetitionFormValues = z.infer<ReturnType<typeof createCompetitionSchema>>;

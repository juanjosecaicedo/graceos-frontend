import { z } from "zod";

type TFn = (key: string, params?: Record<string, string | number>) => string;

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const optionalDate = z.string().regex(DATE).or(z.literal(""));
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const IMAGE_MAX_BYTES = 2 * 1024 * 1024;

export const createCompetitionSchema = (t: TFn) =>
  z
    .object({
      scope: z.enum(["cells", "churches"]),
      church_id: z.number().int().positive().nullable(),
      church_ids: z.array(z.number().int().positive()),
      name: z
        .string()
        .trim()
        .min(3, t("daily_challenges.competitions.validation.name_min"))
        .max(120, t("daily_challenges.competitions.validation.name_max")),
      description: z.string().max(2000, t("daily_challenges.competitions.validation.description_max")),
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
      has_representatives: z.boolean(),
      seats: z.number().int().min(1).max(10),
      applications_start_on: optionalDate,
      applications_end_on: optionalDate,
      voting_start_on: optionalDate,
      voting_end_on: optionalDate,
      questions_per_day: z.number().int().min(1).max(10),
      image: z
        .custom<File>((v) => typeof File !== "undefined" && v instanceof File)
        .refine((f) => IMAGE_TYPES.includes(f.type), t("daily_challenges.competitions.validation.image_type"))
        .refine((f) => f.size <= IMAGE_MAX_BYTES, t("daily_challenges.competitions.validation.image_size"))
        .nullable(),
    })
    .superRefine((v, ctx) => {
      const issue = (path: string, key: string) =>
        ctx.addIssue({ code: "custom", path: [path], message: t(`daily_challenges.competitions.validation.${key}`) });

      if (v.ends_on < v.starts_on) issue("ends_on", "ends_after_start");
      if (v.scope === "cells" && !v.church_id) issue("church_id", "church_required");
      if (v.scope === "cells" && !v.all_groups && v.small_group_ids.length < 2) issue("small_group_ids", "groups_min");
      if (v.scope === "churches" && v.church_ids.length < 2) issue("church_ids", "churches_min");
      if (!v.has_representatives) return;

      const stages = ["applications_start_on", "applications_end_on", "voting_start_on", "voting_end_on"] as const;
      const missing = stages.find((s) => v[s] === "");
      if (missing) return issue(missing, "stage_dates_required");
      if (v.applications_end_on < v.applications_start_on) issue("applications_end_on", "stage_dates_order");
      if (v.voting_start_on <= v.applications_end_on) issue("voting_start_on", "stage_dates_order");
      if (v.voting_end_on < v.voting_start_on) issue("voting_end_on", "stage_dates_order");
      if (v.starts_on <= v.voting_end_on) issue("starts_on", "stage_dates_order");
    });

export type CompetitionFormValues = z.infer<ReturnType<typeof createCompetitionSchema>>;

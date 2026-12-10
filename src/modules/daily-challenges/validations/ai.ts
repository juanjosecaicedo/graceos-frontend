import { z } from "zod";

type TFn = (key: string, params?: Record<string, string | number>) => string;

export const AI_MAX_COUNT = 10;

export const createChallengeAiSchema = (t: TFn) =>
  z
    .object({
      topic: z
        .string()
        .trim()
        .min(3, t("daily_challenges.ai.validation.topic_min"))
        .max(500, t("daily_challenges.ai.validation.topic_max")),
      count: z.number().int().min(1).max(AI_MAX_COUNT),
      difficulty: z.enum(["mixed", "easy", "medium", "hard"]),
      type: z.enum(["choice", "passage", "mixed"]),
      start_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, t("daily_challenges.validation.date_required")),
      is_global: z.boolean(),
      church_id: z.number().int().positive().nullable().optional(),
    })
    .refine((v) => v.is_global || (v.church_id !== null && v.church_id !== undefined), {
      path: ["church_id"],
      message: t("daily_challenges.validation.church_required"),
    });

export type ChallengeAiFormValues = z.infer<ReturnType<typeof createChallengeAiSchema>>;

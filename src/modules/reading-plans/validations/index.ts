import { z } from "zod";

type TFn = (key: string) => string;

export const createReadingPlanSchema = (t: TFn) =>
  z.object({
    title: z.string().min(2, t("reading_plans.validation.title_min")),
    description: z.string().optional(),
    duration_days: z.number().int().min(1, t("reading_plans.validation.duration_min")),
    category: z.enum(["devotional", "bible_book", "topical", "new_believer"]),
    is_published: z.boolean(),
  });

export type ReadingPlanFormValues = z.infer<ReturnType<typeof createReadingPlanSchema>>;

export const createReadingPlanDaySchema = (t: TFn) =>
  z.object({
    day_number: z.number().int().min(1),
    title: z.string().min(2, t("reading_plans.validation.title_min")),
    scripture_reference: z.string().min(2, t("reading_plans.validation.scripture_min")),
    devotional_content: z.string().min(5, t("reading_plans.validation.content_min")),
    reflection_question: z.string().optional(),
  });

export type ReadingPlanDayFormValues = z.infer<ReturnType<typeof createReadingPlanDaySchema>>;

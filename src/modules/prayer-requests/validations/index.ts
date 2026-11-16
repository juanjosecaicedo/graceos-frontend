import { z } from "zod";

type TFn = (key: string) => string;

export const createAnswerPrayerRequestSchema = (t: TFn) =>
  z.object({
    answered_note: z
      .string()
      .max(2000, t("prayer_requests.validation.answered_note_max"))
      .optional(),
  });

export type AnswerPrayerRequestFormValues = z.infer<
  ReturnType<typeof createAnswerPrayerRequestSchema>
>;

export const createPrayerRequestSchema = (t: TFn) =>
  z.object({
    member_id: z
      .number({ message: t("prayer_requests.validation.member_required") })
      .min(1, t("prayer_requests.validation.member_required")),
    title: z
      .string()
      .min(3, t("prayer_requests.validation.title_min"))
      .max(255, t("prayer_requests.validation.title_max")),
    description: z
      .string()
      .min(5, t("prayer_requests.validation.description_min")),
    visibility: z.enum(["public", "pastoral_only", "anonymous"]),
  });

export type CreatePrayerRequestFormValues = z.infer<
  ReturnType<typeof createPrayerRequestSchema>
>;

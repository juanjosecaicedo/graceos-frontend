import { z } from "zod";
import { PRAYER_REQUEST_CATEGORIES, PrayerRequestCategory } from "../types";

type TFn = (key: string) => string;

export const createAnswerPrayerRequestSchema = (t: TFn) =>
  z
    .object({
      answered_note: z
        .string()
        .max(2000, t("prayer_requests.validation.answered_note_max"))
        .optional(),
      share_as_testimony: z.boolean(),
      testimony_anonymous: z.boolean(),
    })
    .refine((v) => !v.share_as_testimony || Boolean(v.answered_note?.trim()), {
      path: ["answered_note"],
      message: t("prayer_requests.validation.answered_note_required_for_testimony"),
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
    category: z.enum(PRAYER_REQUEST_CATEGORIES as [PrayerRequestCategory, ...PrayerRequestCategory[]]),
    is_urgent: z.boolean(),
  });

export type CreatePrayerRequestFormValues = z.infer<
  ReturnType<typeof createPrayerRequestSchema>
>;

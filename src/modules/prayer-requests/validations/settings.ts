import { z } from "zod";
import { PRAYER_REQUEST_CATEGORIES, PrayerRequestCategory } from "../types";

type TFn = (key: string) => string;

const categoryEnum = z.enum(PRAYER_REQUEST_CATEGORIES as [PrayerRequestCategory, ...PrayerRequestCategory[]]);

export const createPrayerWallSettingsSchema = (t: TFn) =>
  z.object({
    intercessor_team_id: z.number().nullable(),
    notify_pastors: z.boolean(),
    renewal_days: z
      .number({ message: t("prayer_requests.settings.validation.number") })
      .int()
      .min(1, t("prayer_requests.settings.validation.renewal_days"))
      .max(365, t("prayer_requests.settings.validation.renewal_days")),
    archive_after_days: z
      .number({ message: t("prayer_requests.settings.validation.number") })
      .int()
      .min(1, t("prayer_requests.settings.validation.archive_after_days"))
      .max(90, t("prayer_requests.settings.validation.archive_after_days")),
    encouragements_enabled: z.boolean(),
    encouragements_require_review: z.boolean(),
    encouragement_max_length: z
      .number({ message: t("prayer_requests.settings.validation.number") })
      .int()
      .min(20, t("prayer_requests.settings.validation.max_length"))
      .max(500, t("prayer_requests.settings.validation.max_length")),
    hidden_categories: z.array(categoryEnum),
  });

export type PrayerWallSettingsFormValues = z.infer<ReturnType<typeof createPrayerWallSettingsSchema>>;

import { z } from "zod";

type TFn = (key: string) => string;

export const createKidsCheckinSettingsSchema = (t: TFn) =>
  z.object({
    require_code: z.boolean(),
    show_pickup_photo: z.boolean(),
    leader_approves_unlisted: z.boolean(),
    notify_family_on_checkout: z.boolean(),
    allow_precheckin: z.boolean(),
    auto_assign_room: z.boolean(),
    block_when_full: z.boolean(),
    open_minutes_before: z
      .number({ message: t("kids_checkin.validation.number") })
      .int()
      .min(0, t("kids_checkin.validation.open_minutes"))
      .max(240, t("kids_checkin.validation.open_minutes")),
    print_allergy_on_label: z.boolean(),
    print_guardian_label: z.boolean(),
    send_digital_label: z.boolean(),
  });

export type KidsCheckinSettingsFormValues = z.infer<ReturnType<typeof createKidsCheckinSettingsSchema>>;

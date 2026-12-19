import { z } from "zod";

type TFn = (key: string) => string;

const optionalCount = (t: TFn) =>
  z.number({ message: t("kids_checkin.validation.number") }).int().min(1, t("kids_checkin.validation.positive")).nullable();

/** Ages are typed in years and months and sent to the API in months. */
export const createKidRoomSchema = (t: TFn) =>
  z.object({
    name: z.string().trim().min(1, t("kids_checkin.validation.name_required")).max(100, t("kids_checkin.validation.name_max")),
    min_age_months: z.number({ message: t("kids_checkin.validation.number") }).int().min(0).max(240),
    max_age_months: z.number({ message: t("kids_checkin.validation.number") }).int().min(0).max(240),
    capacity: optionalCount(t),
    kids_per_teacher: optionalCount(t),
    location: z.string().max(150, t("kids_checkin.validation.location_max")).nullable(),
    is_active: z.boolean(),
  }).refine((v) => v.max_age_months >= v.min_age_months, {
    path: ["max_age_months"],
    message: t("kids_checkin.validation.age_range"),
  });

export type KidRoomFormValues = z.infer<ReturnType<typeof createKidRoomSchema>>;

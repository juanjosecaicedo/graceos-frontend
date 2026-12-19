import { z } from "zod";
import { KID_ALERT_REASONS } from "../types/constants";

type TFn = (key: string) => string;

export const createKidAlertSchema = (t: TFn) =>
  z.object({
    reason: z.enum(KID_ALERT_REASONS),
    message: z.string().trim().max(255, t("kids_checkin.validation.message_max")),
  }).refine((v) => v.reason !== "other" || v.message.length > 0, {
    path: ["message"],
    message: t("kids_checkin.validation.message_required"),
  });

export type KidAlertFormValues = z.infer<ReturnType<typeof createKidAlertSchema>>;

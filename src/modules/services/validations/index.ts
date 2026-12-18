import { z } from "zod";
import { baseQuerySchema } from "@/lib/zod-validations/base";
import { notificationRecipientsSchema } from "@/lib/zod-validations/notifications";

export const getServiceSchema = (t: (key: string) => string) =>
  z.object({
    name: z.string().min(2, t("services.validation.name_min")),
    start_time: z.string().min(1, t("services.validation.start_time_required")),
    end_time: z.string().min(1, t("services.validation.end_time_required")),
    description: z.string().optional(),
    church_id: z.number().min(1, t("services.validation.church_required")),
    expected_attendees: z.number().optional(),
    day: z.number().min(1, t("services.validation.day_required")),
    target_audience: z.enum([
      "general",
      "youth",
      "kids",
      "men",
      "women",
      "couples",
      "seniors",
    ]),
    notification_recipients: notificationRecipientsSchema,
  });

export const serviceSchema = getServiceSchema((key) => key);

export const serviceQuerySchema = baseQuerySchema.extend({
  orderBy: z.enum(["name", "day"]).optional(),
  name: z.string().optional(),
  day: z.string().optional(),
  church_id: z.string().optional(),
  target_audience: z.string().optional(),
});

export type ServiceFormData = z.infer<typeof serviceSchema>;

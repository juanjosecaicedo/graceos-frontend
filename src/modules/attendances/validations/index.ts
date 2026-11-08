import { z } from "zod";
import { baseQuerySchema } from "@/lib/zod-validations/base";

export const getCreateAttendanceSchema = (t: (key: string) => string) =>
  z
    .object({
      member_id: z.number().min(1, t("attendances.validation.member_required")),
      service_id: z.number().nullable().optional(),
      event_id: z.number().nullable().optional(),
    })
    .refine((data) => data.service_id || data.event_id, {
      message: t("attendances.validation.service_or_event_required"),
    });

export const getBulkAttendanceSchema = (t: (key: string) => string) =>
  z
    .object({
      member_ids: z.array(z.number()).min(1, t("attendances.validation.members_min")),
      service_id: z.number().nullable().optional(),
      event_id: z.number().nullable().optional(),
    })
    .refine((data) => data.service_id || data.event_id, {
      message: t("attendances.validation.service_or_event_required"),
    });

export const attendanceQuerySchema = baseQuerySchema.extend({
  member_id: z.string().optional(),
  service_id: z.string().optional(),
  event_id: z.string().optional(),
  church_id: z.string().optional(),
});

export type CreateAttendanceFormData = z.infer<ReturnType<typeof getCreateAttendanceSchema>>;
export type BulkAttendanceFormData = z.infer<ReturnType<typeof getBulkAttendanceSchema>>;


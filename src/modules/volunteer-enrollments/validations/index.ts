import { z } from "zod"

export const getEnrollMemberSchema = (t: (key: string) => string) => z.object({
  member_id: z.number({ error: t("volunteering.enrollments.validation.member_required") })
    .min(1, { message: t("volunteering.enrollments.validation.member_required") }),
  notes: z.string().optional(),
})

export const enrollMemberSchema = getEnrollMemberSchema((k) => k)
export type EnrollMemberFormData = z.infer<typeof enrollMemberSchema>

export const getRejectEnrollmentSchema = (t: (key: string) => string) => z.object({
  reason: z.string().min(3, { message: t("volunteering.enrollments.validation.reason_required") }),
})

export const rejectEnrollmentSchema = getRejectEnrollmentSchema((k) => k)
export type RejectEnrollmentFormData = z.infer<typeof rejectEnrollmentSchema>

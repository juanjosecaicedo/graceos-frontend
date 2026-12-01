import { z } from 'zod'

type TFn = (key: string, params?: Record<string, string | number>) => string

export const createAppointmentSchema = (t: TFn) =>
  z
    .object({
      member_id: z
        .number()
        .min(1, t('appointments.validation.member_required')),
      type: z.enum(['in_person', 'virtual']),
      scheduled_at: z.string().min(1, t('appointments.validation.scheduled_at_required')),
      appointment_category_id: z.number().optional(),
      assignee_id: z.number().optional(),
      notes: z.string().optional(),
      location: z.string().optional(),
      meeting_link: z.string().optional(),
    })
    .superRefine((data, ctx) => {
      if (data.type === 'in_person' && !data.location?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t('appointments.validation.location_required'),
          path: ['location'],
        })
      }
      if (data.type === 'virtual') {
        if (!data.meeting_link?.trim()) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: t('appointments.validation.meeting_link_required'),
            path: ['meeting_link'],
          })
        } else {
          try {
            new URL(data.meeting_link)
          } catch {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: t('appointments.validation.meeting_link_url'),
              path: ['meeting_link'],
            })
          }
        }
      }
    })

export const createCategorySchema = (t: TFn) =>
  z.object({
    name: z
      .string()
      .min(1, t('appointments.validation.name_required'))
      .min(2, t('appointments.validation.name_min', { min: 2 })),
    description: z.string().optional(),
    color: z
      .string()
      .regex(/^#[0-9A-Fa-f]{6}$/, t('appointments.validation.color_invalid')),
    is_active: z.boolean(),
  })

export const createReasonSchema = (t: TFn) =>
  z.object({
    reason: z
      .string()
      .min(1, t('appointments.validation.reason_required'))
      .min(5, t('appointments.validation.reason_min', { min: 5 })),
  })

export const createAssignSchema = (t: TFn) =>
  z.object({
    assignee_id: z.string().min(1, t('appointments.validation.assignee_required')),
  })

export const createMeetingLinkSchema = (t: TFn) =>
  z.object({
    meeting_link: z
      .string()
      .min(1, t('appointments.validation.meeting_link_required'))
      .url(t('appointments.validation.meeting_link_url')),
  })

export type AppointmentFormValues = z.infer<ReturnType<typeof createAppointmentSchema>>
export type CategoryFormValues = z.infer<ReturnType<typeof createCategorySchema>>
export type ReasonFormValues = z.infer<ReturnType<typeof createReasonSchema>>
export type AssignFormValues = z.infer<ReturnType<typeof createAssignSchema>>
export type MeetingLinkFormValues = z.infer<ReturnType<typeof createMeetingLinkSchema>>


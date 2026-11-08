import * as z from "zod";

export const appointmentPublicFormSchema = z.object({
  appointment_category_id: z.string().or(z.number()),
  member_id: z.string().or(z.number()),
  type: z.enum(["in_person", "virtual"]),
  scheduled_at: z.string(),
  notes: z.string().optional(),
  location: z.string().optional(),
  meeting_link: z.string().optional(),
});

export type AppointmentPublicFormData = z.infer<typeof appointmentPublicFormSchema>;


import { z } from "zod"

export const getVolunteerOpportunitySchema = (t: (key: string) => string) => z.object({
  title: z.string().min(3, { message: t("volunteering.opportunities.validation.title_min") }),
  description: z.string().min(10, { message: t("volunteering.opportunities.validation.description_min") }),
  required_skills: z.array(z.string().min(1)),
  time_commitment: z.string().optional(),
  start_date: z.string().refine((d) => !Number.isNaN(Date.parse(d)), {
    message: t("volunteering.opportunities.validation.date_invalid"),
  }),
  end_date: z.string().refine((d) => !Number.isNaN(Date.parse(d)), {
    message: t("volunteering.opportunities.validation.date_invalid"),
  }),
  volunteers_needed: z.number().int().min(1, { message: t("volunteering.opportunities.validation.volunteers_needed_min") }),
  status: z.enum(["open", "closed", "completed", "cancelled"]).optional(),
  church_id: z.number().optional(),
}).refine((data) => Date.parse(data.end_date) >= Date.parse(data.start_date), {
  message: t("volunteering.opportunities.validation.end_date_before_start"),
  path: ["end_date"],
})

export const volunteerOpportunitySchema = getVolunteerOpportunitySchema((k) => k)

export type VolunteerOpportunityFormData = z.infer<typeof volunteerOpportunitySchema>

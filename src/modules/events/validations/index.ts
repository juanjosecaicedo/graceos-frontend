import { baseQuerySchema } from "@/lib/zod-validations"
import { z } from "zod"


export const eventSchema = z.object({
  title: z.string().min(3, { message: "El título debe tener al menos 3 caracteres." }),
  description: z.string().min(10, { message: "La descripción debe tener al menos 10 caracteres." }),
  category: z.enum(["culto", "reunión", "retiro", "conferencia", "evento_especial", "taller", "otro"], {
    message: "Selecciona una categoría.",
  }),
  start: z.string().refine((d) => !Number.isNaN(Date.parse(d)), { message: "Fecha inválida." }),
  end: z.string().refine((d) => !Number.isNaN(Date.parse(d)), { message: "Fecha inválida." }),
  location: z.string().min(2, { message: "La ubicación es requerida." }),
  churchId: z.number({
    error: "Debe seleccionar una iglesia.",
  }).min(1, { message: "Debe seleccionar una iglesia." }),
  expectedAttendees: z.number().optional(),
  fileId: z.number().optional(),
  notificationRecipients: z.object({
    option: z.enum(["districts", "district_coordinators", "members", "churches", "teams", "team_leaders", "church_leaders", "responsible", "shepherds", "local_church", "all"]),
    districtIds: z.array(z.number()).optional(),
    districtCoordinatorIds: z.array(z.number()).optional(),
    memberIds: z.array(z.number()).optional(),
    churchIds: z.array(z.number()).optional(),
    teamIds: z.array(z.number()).optional(),
    teamLeaderIds: z.array(z.number()).optional(),
    churchLeaderIds: z.array(z.number()).optional(),
    responsibleIds: z.array(z.number()).optional(),
    shepherdIds: z.array(z.number()).optional(),

  }).superRefine((data, ctx) => {
    if (data.option === "districts" && data?.districtIds?.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Debes seleccionar al menos un distrito.",
        path: ["notificationRecipients", "districtIds"]
      })
    }
    if (data.option === "district_coordinators" && data?.districtCoordinatorIds?.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Debes seleccionar al menos un coordinador de distrito.",
        path: ["notificationRecipients", "districtCoordinatorIds"]
      })
    }
    if (data.option === "members" && data?.memberIds?.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Debes seleccionar al menos un miembro.",
        path: ["notificationRecipients", "memberIds"]
      })
    }
    if (data.option === "churches" && data?.churchIds?.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Debes seleccionar al menos una iglesia.",
        path: ["notificationRecipients", "churchIds"]
      })
    }
    if (data.option === "teams" && data?.teamIds?.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Debes seleccionar al menos un equipo.",
        path: ["notificationRecipients", "teamIds"]
      })
    }
    if (data.option === "team_leaders" && data?.teamLeaderIds?.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Debes seleccionar al menos un líder de equipo.",
        path: ["notificationRecipients", "teamLeaderIds"]
      })
    }
    if (data.option === "church_leaders" && data?.churchLeaderIds?.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Debes seleccionar al menos un líder de iglesia.",
        path: ["notificationRecipients", "churchLeaderIds"]
      })
    }
    if (data.option === "responsible" && data?.responsibleIds?.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Debes seleccionar al menos un responsable.",
        path: ["notificationRecipients", "responsibleIds"]
      })
    }
    if (data.option === "shepherds" && data?.shepherdIds?.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Debes seleccionar al menos un pastor.",
        path: ["notificationRecipients", "shepherdIds"]
      })
    }
    //return true
  }),
})

export const eventQuerySchema = baseQuerySchema.extend({
  orderBy: z.enum(["title", "date"]).optional(),
  title: z.string().optional(),
  date: z.string().optional(),
  churchId: z.string().optional(),
})

export type EventFormData = z.infer<typeof eventSchema>
export type EventQuery = z.infer<typeof eventQuerySchema>
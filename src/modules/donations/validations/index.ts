import { z } from "zod";
import { baseQuerySchema } from "@/lib/zod-validations";

export const donationSchema = z.object({
  amount: z
    .number({ message: "El monto es requerido" })
    .positive("El monto debe ser mayor a 0"),
  date: z.date().refine((date) => !isNaN(date.getTime()), "Fecha inválida"),
  donor: z.string().optional(),
  note: z.string().optional(),
  type: z.enum(["anonymous", "identified", "member"]),
  campaignId: z.number().min(1, "Debe seleccionar una campaña"),
  memberId: z.number().optional().nullable(),
});

export const campaignSchema = z
  .object({
    name: z.string().min(3, "El nombre debe tener al menos 3 caracteres"),
    description: z.string().min(10, "La descripción debe tener al menos 10 caracteres"),
    goal: z
      .number({ message: "La meta es requerida" })
      .positive("Debe ser mayor a 0"),
    startDate: z.date().refine((date) => !isNaN(date.getTime()), "Fecha inválida"),
    endDate: z.date().refine((date) => !isNaN(date.getTime()), "Fecha inválida"),
    categoryId: z.number().min(1, "Debe seleccionar una categoría"),
    churchId: z.number().optional().nullable(),
  })
  .refine((data) => data.endDate > data.startDate, {
    message: "La fecha de fin debe ser mayor a la fecha de inicio",
    path: ["endDate"],
  });

export const donationQuerySchema = baseQuerySchema.extend({
  campaignId: z.number().optional(),
  memberId: z.number().optional(),
});

export const campaignQuerySchema = baseQuerySchema.extend({
  churchId: z.number().optional(),
  categoryId: z.number().optional(),
});

export type DonationFormData = z.infer<typeof donationSchema>;
export type CampaignFormData = z.infer<typeof campaignSchema>;

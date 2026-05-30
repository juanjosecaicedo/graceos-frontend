import { z } from "zod";

export const createEventCollectionSchema = z.object({
  event_id: z.number().int().positive("El evento es requerido"),
  name: z.string().min(1, "El nombre es requerido").max(255, "El nombre es muy largo"),
  description: z.string().optional(),
  total_amount: z.coerce.number().min(0, "El monto debe ser mayor o igual a 0"),
  allow_installments: z.coerce.number().int().min(0, "Debe ser un número entero positivo").default(1),
  is_active: z.boolean().default(true),
});

export const updateEventCollectionSchema = createEventCollectionSchema.partial();

export const eventCollectionsQuerySchema = z.object({
  page: z.coerce.number().min(1).default(1),
  per_page: z.coerce.number().min(1).max(100).default(10),
  search: z.string().optional(),
  event_id: z.coerce.number().optional(),
});

export type CreateEventCollectionInput = z.infer<typeof createEventCollectionSchema>;
export type UpdateEventCollectionInput = z.infer<typeof updateEventCollectionSchema>;
export type EventCollectionQueryInput = z.infer<typeof eventCollectionsQuerySchema>;

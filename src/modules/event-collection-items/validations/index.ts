import { z } from "zod";

export const createEventCollectionItemSchema = z.object({
  event_collection_id: z.number().int().positive("La colecta es requerida"),
  name: z.string().min(1, "El nombre es requerido").max(255, "El nombre es muy largo"),
  description: z.string().optional(),
  price: z.coerce.number().min(0, "El precio debe ser mayor o igual a 0"),
  stock: z.coerce.number().int().min(0, "El stock debe ser mayor o igual a 0").default(0),
});

export const updateEventCollectionItemSchema = createEventCollectionItemSchema.partial();

export type CreateEventCollectionItemInput = z.infer<typeof createEventCollectionItemSchema>;
export type UpdateEventCollectionItemInput = z.infer<typeof updateEventCollectionItemSchema>;

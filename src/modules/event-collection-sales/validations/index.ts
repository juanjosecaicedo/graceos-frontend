import { z } from "zod";

export const createEventCollectionSaleSchema = z.object({
  event_collection_item_id: z.number().int().positive("El artículo es requerido"),
  member_id: z.number().int().positive().optional(),
  person_name: z.string().max(255).optional(),
  quantity: z.coerce.number().int().positive("La cantidad debe ser mayor a 0"),
  total_price: z.coerce.number().positive("El precio total debe ser mayor a 0"),
  sale_date: z.string().min(1, "La fecha es requerida"),
});

export const updateEventCollectionSaleSchema = createEventCollectionSaleSchema.partial();

export type CreateEventCollectionSaleInput = z.infer<typeof createEventCollectionSaleSchema>;
export type UpdateEventCollectionSaleInput = z.infer<typeof updateEventCollectionSaleSchema>;

import { z } from "zod";
import { PAYMENT_METHODS, PAYMENT_STATUSES } from "../types";

export const createEventCollectionPaymentSchema = z.object({
  event_collection_id: z.number().int().positive("La colecta es requerida"),
  member_id: z.number().int().positive().optional(),
  person_name: z.string().max(255).optional(),
  amount: z.coerce.number().positive("El monto debe ser mayor a 0"),
  payment_date: z.string().min(1, "La fecha es requerida"),
  payment_method: z.enum(PAYMENT_METHODS, { message: "Método de pago inválido" }),
  status: z.enum(PAYMENT_STATUSES, { message: "Estado inválido" }).default("completed"),
  notes: z.string().optional(),
});

export const updateEventCollectionPaymentSchema = createEventCollectionPaymentSchema.partial();

export type CreateEventCollectionPaymentInput = z.infer<typeof createEventCollectionPaymentSchema>;
export type UpdateEventCollectionPaymentInput = z.infer<typeof updateEventCollectionPaymentSchema>;

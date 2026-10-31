import { z } from "zod";
import type { TFunction } from "@/context/i18n-context";

export const getCreateEventCollectionSchema = (t: TFunction) =>
  z.object({
    event_id: z
      .number()
      .int()
      .positive(t("eventCollections.validation.event_required")),
    name: z
      .string()
      .min(1, t("eventCollections.validation.name_required"))
      .max(255, t("eventCollections.validation.name_max")),
    description: z.string().optional(),
    total_amount: z.coerce
      .number()
      .min(0, t("eventCollections.validation.total_amount_min")),
    allow_installments: z.coerce
      .number()
      .int()
      .min(0, t("eventCollections.validation.installments_min"))
      .default(1),
    is_active: z.boolean().default(true),
  });

export const getUpdateEventCollectionSchema = (t: TFunction) =>
  getCreateEventCollectionSchema(t).partial();

export const createEventCollectionSchema = getCreateEventCollectionSchema(
  (key) => key,
);

export const updateEventCollectionSchema = createEventCollectionSchema.partial();

export const eventCollectionsQuerySchema = z.object({
  page: z.coerce.number().min(1).default(1),
  per_page: z.coerce.number().min(1).max(100).default(10),
  search: z.string().optional(),
  event_id: z.coerce.number().optional(),
});

export type CreateEventCollectionInput = z.infer<
  typeof createEventCollectionSchema
>;
export type UpdateEventCollectionInput = z.infer<
  typeof updateEventCollectionSchema
>;
export type EventCollectionQueryInput = z.infer<
  typeof eventCollectionsQuerySchema
>;

import { z } from "zod";
import type { TFunction } from "@/context/i18n-context";

export const getCreateEventCollectionItemSchema = (t: TFunction) =>
  z.object({
    event_collection_id: z
      .number()
      .int()
      .positive(t("eventCollections.items.validation.collection_required")),
    name: z
      .string()
      .min(1, t("eventCollections.items.validation.name_required"))
      .max(255, t("eventCollections.items.validation.name_max")),
    description: z.string().optional(),
    price: z.coerce
      .number()
      .min(0, t("eventCollections.items.validation.price_min")),
    stock: z.coerce
      .number()
      .int()
      .min(0, t("eventCollections.items.validation.stock_min"))
      .default(0),
  });

export const getUpdateEventCollectionItemSchema = (t: TFunction) =>
  getCreateEventCollectionItemSchema(t).partial();

export const createEventCollectionItemSchema = getCreateEventCollectionItemSchema(
  (key) => key,
);

export const updateEventCollectionItemSchema = createEventCollectionItemSchema.partial();

export type CreateEventCollectionItemInput = z.infer<
  typeof createEventCollectionItemSchema
>;
export type UpdateEventCollectionItemInput = z.infer<
  typeof updateEventCollectionItemSchema
>;

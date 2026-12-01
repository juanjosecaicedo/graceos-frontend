import { z } from "zod";
import type { TFunction } from "@/context/i18n-context";

export const getCreateEventCollectionSaleSchema = (t: TFunction) =>
  z.object({
    event_collection_item_id: z
      .number()
      .int()
      .positive(t("eventCollections.sales.validation.item_required")),
    member_id: z.number().int().positive().optional(),
    person_name: z.string().max(255).optional(),
    quantity: z.coerce
      .number()
      .int()
      .positive(t("eventCollections.sales.validation.quantity_positive")),
    total_price: z.coerce
      .number()
      .positive(t("eventCollections.sales.validation.total_price_positive")),
    sale_date: z
      .string()
      .min(1, t("eventCollections.sales.validation.date_required")),
  });

export const getUpdateEventCollectionSaleSchema = (t: TFunction) =>
  getCreateEventCollectionSaleSchema(t).partial();

export const createEventCollectionSaleSchema =
  getCreateEventCollectionSaleSchema((key) => key);

export const updateEventCollectionSaleSchema =
  createEventCollectionSaleSchema.partial();

export type CreateEventCollectionSaleInput = z.infer<
  typeof createEventCollectionSaleSchema
>;
export type UpdateEventCollectionSaleInput = z.infer<
  typeof updateEventCollectionSaleSchema
>;

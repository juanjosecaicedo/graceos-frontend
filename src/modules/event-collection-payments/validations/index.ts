import { z } from "zod";
import type { TFunction } from "@/context/i18n-context";
import { PAYMENT_METHODS, PAYMENT_STATUSES } from "../types";

export const getCreateEventCollectionPaymentSchema = (t: TFunction) =>
  z.object({
    event_collection_id: z
      .number()
      .int()
      .positive(t("eventCollections.payments.validation.collection_required")),
    member_id: z.number().int().positive().optional(),
    person_name: z.string().max(255).optional(),
    amount: z.coerce
      .number()
      .positive(t("eventCollections.payments.validation.amount_positive")),
    payment_date: z
      .string()
      .min(1, t("eventCollections.payments.validation.date_required")),
    payment_method: z.enum(PAYMENT_METHODS, {
      message: t("eventCollections.payments.validation.invalid_method"),
    }),
    status: z
      .enum(PAYMENT_STATUSES, {
        message: t("eventCollections.payments.validation.invalid_status"),
      })
      .default("completed"),
    notes: z.string().optional(),
  });

export const getUpdateEventCollectionPaymentSchema = (t: TFunction) =>
  getCreateEventCollectionPaymentSchema(t).partial();

export const createEventCollectionPaymentSchema =
  getCreateEventCollectionPaymentSchema((key) => key);

export const updateEventCollectionPaymentSchema =
  createEventCollectionPaymentSchema.partial();

export type CreateEventCollectionPaymentInput = z.infer<
  typeof createEventCollectionPaymentSchema
>;
export type UpdateEventCollectionPaymentInput = z.infer<
  typeof updateEventCollectionPaymentSchema
>;

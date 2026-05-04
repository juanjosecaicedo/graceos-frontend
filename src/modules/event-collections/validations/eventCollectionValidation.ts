import { z } from "zod";

/**
 * Schema for creating a new eventCollection (Event Collection)
 */
export const createEventCollectionSchema = z.object({
  eventId: z.number().int().positive("Event ID is required"),
  title: z.string().min(1, "Title is required").max(255, "Title is too long"),
  description: z.string().optional(),
  totalAmount: z.coerce.number().min(0, "Amount must be at least 0"),
  allowInstallments: z.boolean().default(false),
  isActive: z.boolean().default(true),
});

/**
 * Schema for updating a eventCollection
 */
export const updateEventCollectionSchema = createEventCollectionSchema.partial();

/**
 * Schema for query parameters
 */
export const eventCollectionsQuerySchema = z.object({
  page: z.coerce.number().min(1).default(1),
  perPage: z.coerce.number().min(1).max(100).default(10),
  search: z.string().optional(),
  eventId: z.coerce.number().optional(),
});

/**
 * Schema for recording a payment
 */
export const createPaymentSchema = z.object({
  eventCollectionId: z.coerce.number().int().positive(),
  memberId: z.coerce.number().int().positive().optional(),
  personName: z.string().optional(),
  amount: z.coerce.number().positive("Amount must be positive"),
  paymentDate: z.coerce.date().default(() => new Date()),
  paymentMethod: z.string().default("cash"),
  status: z.string().default("completed"),
  notes: z.string().optional(),
});

/**
 * Schema for creating an item for sale
 */
export const createItemSchema = z.object({
  eventCollectionId: z.coerce.number().int().positive(),
  name: z.string().min(1, "Item name is required").max(255),
  description: z.string().optional(),
  price: z.coerce.number().min(0, "Price must be at least 0"),
  stock: z.coerce.number().int().min(0).default(0),
});

/**
 * Schema for recording a sale
 */
export const createSaleSchema = z.object({
  eventCollectionId: z.coerce.number().int().positive(),
  itemId: z.coerce.number().int().positive(),
  memberId: z.coerce.number().int().positive().optional(),
  personName: z.string().optional(),
  quantity: z.coerce.number().int().positive().default(1),
  totalPrice: z.coerce.number().min(0),
  saleDate: z.coerce.date().default(() => new Date()),
});

/**
 * Type inference for schemas
 */
export type CreateEventCollectionInput = z.infer<typeof createEventCollectionSchema>;
export type UpdateEventCollectionInput = z.infer<typeof updateEventCollectionSchema>;
export type EventCollectionQueryInput = z.infer<typeof eventCollectionsQuerySchema>;
export type CreatePaymentInput = z.infer<typeof createPaymentSchema>;
export type CreateItemInput = z.infer<typeof createItemSchema>;
export type CreateSaleInput = z.infer<typeof createSaleSchema>;

import { z } from "zod";

/**
 * Schema for creating a new churche
 */
export const createChurcheSchema = z.object({
  name: z.string().min(1, "Name is required").max(150, "Name must be less than 150 characters"),
});

/**
 * Schema for updating a churche
 */
export const updateChurcheSchema = z.object({
  name: z.string().min(1, "Name is required").max(150, "Name must be less than 150 characters").optional(),
});

/**
 * Schema for query parameters
 */
export const churchesQuerySchema = z.object({
  page: z.coerce.number().min(1).default(1),
  perPage: z.coerce.number().min(1).max(100).default(10),
  search: z.string().optional(),
  status: z.string().optional(),
});

/**
 * Type inference for create schema
 */
export type CreateChurcheInput = z.infer<typeof createChurcheSchema>;

/**
 * Type inference for update schema
 */
export type UpdateChurcheInput = z.infer<typeof updateChurcheSchema>;

/**
 * Type inference for query schema
 */
export type ChurcheQueryInput = z.infer<typeof churchesQuerySchema>;

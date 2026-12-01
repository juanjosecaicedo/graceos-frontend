import { z } from "zod";

/**
 * Schema for creating/updating invoice items
 */
export const invoiceItemSchema = z.object({
  description: z.string().min(1, "La descripción es requerida"),
  quantity: z.number().positive("La cantidad debe ser mayor a 0"),
  unitPrice: z.number().min(0, "El precio debe ser mayor o igual a 0"),
  sku: z.string().optional(),
  taxRate: z.number().min(0).max(100).optional(),
  taxCategory: z.string().optional(),
  discountRate: z.number().min(0).max(100).optional(),
  measuringUnit: z.string().optional(),
});

export type InvoiceItemFormData = z.infer<typeof invoiceItemSchema>;

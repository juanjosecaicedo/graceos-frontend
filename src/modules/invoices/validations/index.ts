import { z } from "zod";

export const invoiceFormSchema = z.object({
  invoiceType: z.enum(["sale", "purchase"], {
    message: "El tipo de factura es requerido",
  }),
  churchId: z.number().optional(),
  issueDate: z.date({
    message: "La fecha de emisión es requerida",
  }),
  dueDate: z.date().optional(),
  totalAmount: z.number().positive("El monto debe ser mayor a 0"),
  customerName: z.string().optional(),
  customerIdentification: z.string().optional(),
  customerEmail: z.string().email("Email inválido").optional().or(z.literal("")),
  notes: z.string().optional(),
  prefix: z.string().optional(),
  commercialUserId: z.number().optional(),
  sendImmediately: z.boolean().optional(),
  expenseId: z.number().optional(),
  items: z.array(z.object({
    description: z.string(),
    quantity: z.number(),
    unitPrice: z.number(),
    sku: z.string().optional(),
    taxRate: z.number().optional(),
    discountRate: z.number().optional(),
    measuringUnit: z.string().optional(),
    sourceType: z.string().optional(),
    sourceId: z.number().optional(),
  })).optional(),
});

export type InvoiceFormData = z.infer<typeof invoiceFormSchema>;

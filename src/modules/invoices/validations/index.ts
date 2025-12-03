import { z } from "zod";

export const invoiceFormSchema = z.object({
  churchId: z.number().optional(),
  issueDate: z.date({
    required_error: "La fecha de emisión es requerida",
  }),
  dueDate: z.date().optional(),
  totalAmount: z.number().positive("El monto debe ser mayor a 0"),
  customerName: z.string().optional(),
  customerIdentification: z.string().optional(),
  customerEmail: z.string().email("Email inválido").optional().or(z.literal("")),
  notes: z.string().optional(),
  prefix: z.string().optional(),
});

export type InvoiceFormData = z.infer<typeof invoiceFormSchema>;

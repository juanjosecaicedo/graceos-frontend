import { z } from "zod";
import { COLOR } from "@/lib/validations";
import { baseQuerySchema } from "@/lib/zod-validations";

export const expenseCategorySchema = z.object({
  name: z.string().min(2, "El nombre de la categoría debe tener al menos 2 caracteres"),
  description: z.string().optional(),
  color: COLOR,
  churchId: z.number().optional(),
  visible: z.boolean().default(true),
})

export const expenseSchema = z.object({
  name: z.string().min(2, "El nombre es requerido"),
  categoryId: z.number().min(1, "Debe seleccionar una categoría"),
  amount: z
    .number({ required_error: "El monto es requerido" })
    .positive("El monto debe ser mayor a 0"),
  date: z.date().refine((date) => !isNaN(date.getTime()), "Fecha inválida"),
  churchId: z.number().min(1, "Debe seleccionar una iglesia"),
})

export const expenseQuerySchema = baseQuerySchema.extend({
  orderBy: z.enum(["name", "amount", "date", "donor"]).optional(),
  categoryId: z.number().optional(),
  memberId: z.number().optional(),
  search: z.string().optional(),
  churchId: z.string().optional(),
  uninvoiced: z.string().optional(),
})

export const expenseStatsQuerySchema = baseQuerySchema.extend({
  churchId: z.string().optional(),
})

export type ExpenseFormData = z.infer<typeof expenseSchema>
export type ExpenseCategoryFormData = z.infer<typeof expenseCategorySchema>
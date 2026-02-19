import { COLOR } from "@/lib/validations";
import { baseQuerySchema } from "@/lib/zod-validations";
import { z } from "zod";
const AMOUNT = z
  .string()
  .min(1, "El monto es requerido")
  .refine((val) => {
    const num = Number.parseFloat(val)
    return !isNaN(num) && num > 0
  }, "Debe ser un número mayor a 0")

const AMOUNT_NUMBER = z
  .number({ message: "El monto es requerido" })
  .positive("El monto debe ser mayor a 0")

export const incomeCategorySchema = z.object({
  name: z.string().min(2, "El nombre de la categoría debe tener al menos 2 caracteres"),
  description: z.string().optional(),
  color: COLOR,
  churchId: z.number().optional(),
  visible: z.boolean().default(true),
})


export const baseIncomeSchema = z.object({
  name: z.string().min(2, "El nombre es requerido"),
  categoryId: z.number().min(1, "Debe seleccionar una categoría"),
  amount: AMOUNT_NUMBER,
  date: z.date().refine((date) => !isNaN(date.getTime()), "Fecha inválida"),
  donor: z.string().optional(),
  memberId: z.number().optional(),
  churchId: z.number().min(1, 'La iglesia es requerida'),
})

export const incomeSchema = baseIncomeSchema.refine(
  (data) => data.donor || data.memberId !== undefined,
  {
    message: "Debe ingresar un miembro o un donante",
    path: ["donor"],
  }
)


export const incomeMultipleSchema = z.object({
  name: z.string().min(1, 'El nombre es requerido'),
  churchId: z.number().min(1, 'La iglesia es requerida'),
  categoryId: z.number().min(1, 'La categoría es requerida'),
  incomes: z.array(z.object({
    donor: z.string().optional(),
    memberId: z.number().optional(),
    amount: AMOUNT_NUMBER,
    date: z.date().refine((date) => !isNaN(date.getTime()), "Fecha inválida"),
  }).refine(
    (data) => data.donor || data.memberId !== undefined,
    {
      message: "Debe ingresar un donante o seleccionar un miembro",
      path: ["donor"],
    }
  )).min(1, 'Debe agregar al menos un ingreso')
})

export const incomeQuerySchema = baseQuerySchema.extend({
  memberId: z.string().optional(),
  churchId: z.string().optional(),
  uninvoiced: z.string().optional(),
})

export const financeCategoriesQuerySchema = baseQuerySchema.extend({
  visible: z.string().optional(),
})

export const incomeStatsQuerySchema = baseQuerySchema.extend({
  churchId: z.string().optional(),
})

export type IncomeFormData = z.infer<typeof incomeSchema>
export type IncomeCategoryFormData = z.infer<typeof incomeCategorySchema>
export type IncomeMultipleFormData = z.infer<typeof incomeMultipleSchema>

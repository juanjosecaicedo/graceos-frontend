import { z } from "zod";
import { COLOR } from "@/lib/validations";
import { baseQuerySchema } from "@/lib/zod-validations";

const defaultT = (key: string) => key;

export const buildExpenseCategorySchema = (
  t: (key: string) => string = defaultT,
) =>
  z.object({
    name: z
      .string()
      .min(
        2,
        t("expenses.validation.category_name_min") ||
          "El nombre de la categoría debe tener al menos 2 caracteres",
      ),
    description: z.string().optional(),
    color: COLOR,
  });

export const buildExpenseSchema = (
  t: (key: string) => string = defaultT,
) =>
  z.object({
    name: z.string().min(2, t("expenses.validation.name_min") || "El nombre es requerido"),
    categoryId: z.number().min(
      1,
      t("expenses.validation.category_required") || "Debe seleccionar una categoría",
    ),
    amount: z
      .number({ message: t("expenses.validation.amount_required") || "El monto es requerido" })
      .positive(t("expenses.validation.amount_positive") || "El monto debe ser mayor a 0"),
    date: z
      .date()
      .refine(
        (date) => !isNaN(date.getTime()),
        t("expenses.validation.date_invalid") || "Fecha inválida",
      ),
    churchId: z.number().min(
      1,
      t("expenses.validation.church_required") || "Debe seleccionar una iglesia",
    ),
  });

export const expenseCategorySchema = buildExpenseCategorySchema();
export const expenseSchema = buildExpenseSchema();

export const expenseQuerySchema = baseQuerySchema.extend({
  orderBy: z.enum(["name", "amount", "date", "donor"]).optional(),
  categoryId: z.number().optional(),
  memberId: z.number().optional(),
  search: z.string().optional(),
  churchId: z.string().optional(),
  uninvoiced: z.string().optional(),
});

export const expenseStatsQuerySchema = baseQuerySchema.extend({
  churchId: z.string().optional(),
});

export type ExpenseFormData = z.infer<typeof expenseSchema>;
export type ExpenseCategoryFormData = z.infer<typeof expenseCategorySchema>;
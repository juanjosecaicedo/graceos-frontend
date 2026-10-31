import { baseQuerySchema } from "@/lib/zod-validations";
import { z } from "zod";
import type { TFunction } from "@/context/i18n-context";

const FALLBACK_MESSAGES: Record<string, string> = {
  "incomes.validation.amount_required": "El monto es requerido",
  "incomes.validation.amount_positive": "El monto debe ser mayor a 0",
  "incomes.validation.category_name_min":
    "El nombre de la categoría debe tener al menos 2 caracteres",
  "incomes.validation.color_invalid": "Debe ser un color hexadecimal válido",
  "incomes.validation.name_required": "El nombre es requerido",
  "incomes.validation.category_required": "Debe seleccionar una categoría",
  "incomes.validation.date_invalid": "Fecha inválida",
  "incomes.validation.church_required": "La iglesia es requerida",
  "incomes.validation.donor_or_member_required":
    "Debe ingresar un miembro o un donante",
  "incomes.validation.min_one_income": "Debe agregar al menos un ingreso",
};

const defaultT: TFunction = (key) => FALLBACK_MESSAGES[String(key)] ?? String(key);

const getAmountNumber = (t: TFunction) =>
  z
    .number({ message: t("incomes.validation.amount_required") })
    .positive(t("incomes.validation.amount_positive"));

export const getIncomeCategorySchema = (t: TFunction = defaultT) =>
  z.object({
    name: z.string().min(2, t("incomes.validation.category_name_min")),
    description: z.string().optional(),
    color: z
      .string()
      .regex(/^#[0-9A-F]{6}$/i, t("incomes.validation.color_invalid")),
    churchId: z.number().optional(),
    visible: z.boolean(),
  });

export const incomeCategorySchema = getIncomeCategorySchema();

export const getBaseIncomeSchema = (t: TFunction = defaultT) =>
  z.object({
    name: z.string().min(2, t("incomes.validation.name_required")),
    categoryId: z
      .number({ message: t("incomes.validation.category_required") })
      .min(1, t("incomes.validation.category_required")),
    amount: getAmountNumber(t),
    date: z
      .date({ message: t("incomes.validation.date_invalid") })
      .refine(
        (date) => !isNaN(date.getTime()),
        t("incomes.validation.date_invalid"),
      ),
    donor: z.string().optional(),
    memberId: z.number().optional(),
    churchId: z
      .number({ message: t("incomes.validation.church_required") })
      .min(1, t("incomes.validation.church_required")),
  });

export const baseIncomeSchema = getBaseIncomeSchema();

export const getIncomeSchema = (t: TFunction = defaultT) =>
  getBaseIncomeSchema(t).refine(
    (data) => Boolean(data.donor?.trim()) || data.memberId !== undefined,
    {
      message: t("incomes.validation.donor_or_member_required"),
      path: ["donor"],
    },
  );

export const incomeSchema = getIncomeSchema();

export const getIncomeMultipleSchema = (t: TFunction = defaultT) =>
  z.object({
    name: z.string().min(1, t("incomes.validation.name_required")),
    churchId: z
      .number({ message: t("incomes.validation.church_required") })
      .min(1, t("incomes.validation.church_required")),
    categoryId: z
      .number({ message: t("incomes.validation.category_required") })
      .min(1, t("incomes.validation.category_required")),
    incomes: z
      .array(
        z
          .object({
            donor: z.string().optional(),
            memberId: z.number().optional(),
            amount: getAmountNumber(t),
            date: z
              .date({ message: t("incomes.validation.date_invalid") })
              .refine(
                (date) => !isNaN(date.getTime()),
                t("incomes.validation.date_invalid"),
              ),
          })
          .refine(
            (data) => Boolean(data.donor?.trim()) || data.memberId !== undefined,
            {
              message: t("incomes.validation.donor_or_member_required"),
              path: ["donor"],
            },
          ),
      )
      .min(1, t("incomes.validation.min_one_income")),
  });

export const incomeMultipleSchema = getIncomeMultipleSchema();

export const incomeQuerySchema = baseQuerySchema.extend({
  memberId: z.string().optional(),
  churchId: z.string().optional(),
  uninvoiced: z.string().optional(),
});

export const financeCategoriesQuerySchema = baseQuerySchema.extend({
  visible: z.string().optional(),
});

export const incomeStatsQuerySchema = baseQuerySchema.extend({
  churchId: z.string().optional(),
});

export type IncomeFormData = z.infer<typeof incomeSchema>;
export type IncomeCategoryFormData = z.infer<typeof incomeCategorySchema>;
export type IncomeMultipleFormData = z.infer<typeof incomeMultipleSchema>;

import type { TFunction } from "@/context/i18n-context"

export const FALLBACK_INCOME_MESSAGES: Record<string, string> = {
  "incomes.validation.amount_required": "El monto es requerido",
  "incomes.validation.amount_positive": "El monto debe ser mayor a 0",
  "incomes.validation.category_name_min": "El nombre de la categoría debe tener al menos 2 caracteres",
  "incomes.validation.color_invalid": "Debe ser un color hexadecimal válido",
  "incomes.validation.name_required": "El nombre es requerido",
  "incomes.validation.category_required": "Debe seleccionar una categoría",
  "incomes.validation.date_invalid": "Fecha inválida",
  "incomes.validation.church_required": "La iglesia es requerida",
  "incomes.validation.donor_or_member_required": "Debe ingresar un miembro o un donante",
  "incomes.validation.min_one_income": "Debe agregar al menos un ingreso",
}

export const defaultIncomeT: TFunction = (key) => FALLBACK_INCOME_MESSAGES[String(key)] ?? String(key)


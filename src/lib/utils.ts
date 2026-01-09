import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { format, Locale, parse, parseISO } from "date-fns";
import { es } from 'date-fns/locale';
import { DocumentTypes } from "@/modules/members/types/members"


export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const COLORS = [
  { value: "#EF4444", label: "Rojo" },
  { value: "#F97316", label: "Naranja" },
  { value: "#F59E0B", label: "Amarillo" },
  { value: "#10B981", label: "Verde" },
  { value: "#06B6D4", label: "Cian" },
  { value: "#3B82F6", label: "Azul" },
  { value: "#8B5CF6", label: "Púrpura" },
  { value: "#EC4899", label: "Rosa" },
  { value: "#6B7280", label: "Gris" },
]

export const DEFAULT_COLOR = "#3B82F6" // Azul

export const STATUS = [
  { value: "activo", label: "Activo" },
  { value: "inactivo", label: "Inactivo" },
  { value: "pendiente", label: "Pendiente" }
]

export const DEFAULT_STATUS = "activo"

export const DAYS_OF_WEEK = [
  { label: "Lunes", value: 1 },
  { label: "Martes", value: 2 },
  { label: "Miércoles", value: 3 },
  { label: "Jueves", value: 4 },
  { label: "Viernes", value: 5 },
  { label: "Sábado", value: 7 },
  { label: "Domingo", value: 8 },
]

export const DOCUMENT_TYPES: { label: string; value: DocumentTypes }[] = [
  { label: "Cédula", value: "cedula" },
  { label: "Pasaporte", value: "pasaporte" },
  { label: "Cédula de extranjería", value: "cedula_extranjeria" },
  { label: "Tarjeta de identidad", value: "tarjeta_identidad" },
  { label: "Otro", value: "otro" }
]

export function getAcronym(documentType: DocumentTypes) {
  switch (documentType) {
    case "cedula":
      return "C.C"
    case "pasaporte":
      return "P.P"
    case "cedula_extranjeria":
      return "C.E"
    case "tarjeta_identidad":
      return "T.I"
    case "otro":
  }
}

export function documentToString(documentType: DocumentTypes, documentNumber: string) {
  const label = getAcronym(documentType)
  return `${label}: ${documentNumber}`
}

export function formatToDateInput(dateString: string | undefined): string | undefined {
  if (!dateString) return undefined; // Manejar valores undefined o nulos
  const date = new Date(dateString);
  return date.toISOString().split('T')[0]; // Convertir a formato YYYY-MM-DD
}

export function getInitials(name: string) {
  return name
    ?.trim()
    .split(/\s+/)
    .map(word => word.at(0)?.toLowerCase() ?? '')
    .join('')
}

export function formatPrice(
  value: number | string,
  locale: string = "es-CO",
  currency: string = "COP"
): string {
  const number = typeof value === "string" ? parseFloat(value) : value

  if (isNaN(number)) return value as string

  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
  }).format(number)
}

export function clearPrice(value: string | number) {
  const clearedValue = value.toString().replace(/[^0-9.]/g, "").replace(/\.(\d{2})\d+$/, '.$1')
  return parseFloat(clearedValue)
}


export function parseDate(date: string) {
  if (!date) throw new Error("Invalid date input")

  // Caso 1: fecha ISO (ej: 2025-08-01T23:08:47.648Z)
  if (date.includes("T")) {
    return parseISO(date)
  }

  // Caso 2: fecha simple (ej: 2025-08-01)
  return parse(date, "yyyy-MM-dd", new Date())
}

/**
 *
 * @param date
 * @param formatStr
 * @param locale
 */
export function formatDateTime(date: string, formatStr: string = 'EEEE, dd MMMM yyyy, h:mm a', locale: Locale = es): string {
  const dateObjet = parseISO(date)
  if (!dateObjet) throw new Error("Invalid date input")

  return format(dateObjet, formatStr, {
    locale
  })
}


/**
 * Handle generic filter change
 * @param key
 * @param value
 * @param setFilter
 */
export function handleGenericFilterChange<
  TFilters extends Record<string, any>,
  TKey extends keyof TFilters
>(
  key: TKey,
  value: TFilters[TKey],
  setFilter: React.Dispatch<React.SetStateAction<TFilters>>
) {
  setFilter(prev => {
    return {
      ...prev,
      [key]: value,
      page: key !== "page" ? 1 : value,
    }
  })
}
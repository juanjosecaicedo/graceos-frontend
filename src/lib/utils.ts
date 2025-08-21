import {clsx, type ClassValue} from "clsx"
import {twMerge} from "tailwind-merge"
import {parse, parseISO} from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const COLORS = [
  {value: "#EF4444", label: "Rojo"},
  {value: "#F97316", label: "Naranja"},
  {value: "#F59E0B", label: "Amarillo"},
  {value: "#10B981", label: "Verde"},
  {value: "#06B6D4", label: "Cian"},
  {value: "#3B82F6", label: "Azul"},
  {value: "#8B5CF6", label: "Púrpura"},
  {value: "#EC4899", label: "Rosa"},
  {value: "#6B7280", label: "Gris"},
]

export const DEFAULT_COLOR = "#3B82F6" // Azul

export const STATUS = [
  {value: "activo", label: "Activo"},
  {value: "inactivo", label: "Inactivo"},
  {value: "pendiente", label: "Pendiente"}
]

export const DEFAULT_STATUS = "activo"

export const DAYS_OF_WEEK = [
  {label: "Domingo", value: 1},
  {label: "Lunes", value: 2},
  {label: "Martes", value: 3},
  {label: "Miércoles", value: 4},
  {label: "Jueves", value: 5},
  {label: "Viernes", value: 6},
  {label: "Sábado", value: 7}
]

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

export function parseDate(date: string) {
  if (!date) throw new Error("Invalid date input")

  // Caso 1: fecha ISO (ej: 2025-08-01T23:08:47.648Z)
  if (date.includes("T")) {
    return parseISO(date)
  }

  // Caso 2: fecha simple (ej: 2025-08-01)
  return parse(date, "yyyy-MM-dd", new Date())
}

/*export function getTimeAgo(date: Date) {
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diffInSeconds < 60) return `Hace ${diffInSeconds} segundos`;

  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) return `Hace ${diffInMinutes} ${diffInMinutes === 1 ? 'minuto' : 'minutos'}`;

  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) return `Hace ${diffInHours} ${diffInHours === 1 ? 'hora' : 'horas'}`;

  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 30) return `Hace ${diffInDays} ${diffInDays === 1 ? 'día' : 'días'}`;

  const diffInMonths = Math.floor(diffInDays / 30);
  if (diffInMonths < 12) return `Hace ${diffInMonths} ${diffInMonths === 1 ? 'mes' : 'meses'}`;

  const diffInYears = Math.floor(diffInMonths / 12);
  return `Hace ${diffInYears} ${diffInYears === 1 ? 'año' : 'años'}`;
}*/
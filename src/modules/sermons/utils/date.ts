import { format, parseISO } from "date-fns";
import { enUS, es } from "date-fns/locale";

/** Hoy en la zona horaria del usuario; `toISOString` da mañana en la noche de Colombia. */
export const today = () => format(new Date(), "yyyy-MM-dd");

/** `parseISO` lee la fecha en hora local; `new Date` la corre un día hacia atrás. */
export const formatSermonDate = (date: string, locale: string) =>
  format(parseISO(date), "d MMM yyyy", { locale: locale === "es" ? es : enUS });

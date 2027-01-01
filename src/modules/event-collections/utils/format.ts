import { format, isSameDay, isToday, isYesterday, parse } from "date-fns";
import { enUS, es } from "date-fns/locale";
import type { CollectionEvent } from "../types";
import type { SaleLine } from "../types/money";

type TFn = (key: string, params?: Record<string, string | number>) => string;

const dateLocale = (locale: string) => (locale === "es" ? es : enUS);

export const formatMoney = (value: number, locale: string) =>
  new Intl.NumberFormat(locale === "en" ? "en-US" : "es-CO", {
    style: "currency",
    currency: "COP",
    currencyDisplay: "narrowSymbol",
    maximumFractionDigits: 0,
  }).format(value);

/** "Hoy, 9:42 a. m." o "30 dic, 4:10 p. m." */
export function formatMoment(iso: string, locale: string, t: TFn) {
  const date = new Date(iso);
  const day = isToday(date)
    ? t("eventCollections.date.today")
    : isYesterday(date)
      ? t("eventCollections.date.yesterday")
      : format(date, "d MMM", { locale: dateLocale(locale) });
  return `${day}, ${date.toLocaleTimeString(locale === "es" ? "es-CO" : "en-US", { hour: "numeric", minute: "2-digit" })}`;
}

/** Laravel manda la fecha del evento en hora local, sin zona. */
const parseEventDate = (date: string) => parse(date, "yyyy-MM-dd HH:mm:ss", new Date());

export function formatEventDates({ start_date, end_date }: Pick<CollectionEvent, "start_date" | "end_date">, locale: string) {
  const options = { locale: dateLocale(locale) };
  const start = parseEventDate(start_date);
  const end = end_date ? parseEventDate(end_date) : start;
  const first = format(start, "d MMM yyyy", options);
  return isSameDay(start, end) ? first : `${format(start, "d MMM", options)} – ${format(end, "d MMM yyyy", options)}`;
}

export const withVariant = (name: string, variant: string | null) => (variant ? `${name}, ${variant}` : name);

/** "2 Camiseta L, 1 Termo" */
export const describeLines = (lines: SaleLine[]) =>
  lines.map(({ quantity, item_name, variant_name }) => [quantity, item_name, variant_name].filter(Boolean).join(" ")).join(", ");

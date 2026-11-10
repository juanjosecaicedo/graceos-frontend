import { parseISO, Locale } from "date-fns";
import { toZonedTime, fromZonedTime, formatInTimeZone } from "date-fns-tz";
import { es } from "date-fns/locale";

export const DEFAULT_CHURCH_TIMEZONE = "America/Bogota";

export function nowInTimezone(timezone: string = DEFAULT_CHURCH_TIMEZONE): Date {
  return toZonedTime(new Date(), timezone);
}

export function getDayOfWeekInTimezone(date: Date, timezone: string = DEFAULT_CHURCH_TIMEZONE): number {
  return toZonedTime(date, timezone).getDay();
}

export function formatDateInTimezone(
  date: Date,
  timezone: string = DEFAULT_CHURCH_TIMEZONE,
  formatStr: string = "yyyy-MM-dd",
  options?: { locale?: Locale },
): string {
  return formatInTimeZone(date, timezone, formatStr, {
    locale: options?.locale || es,
  });
}

export function parseIsoInTimezone(
  dateString: string,
  timezone: string = DEFAULT_CHURCH_TIMEZONE,
): Date {
  return toZonedTime(parseISO(dateString), timezone);
}

export function convertBetweenTimezones(date: Date, fromTz: string, toTz: string): Date {
  return toZonedTime(fromZonedTime(date, fromTz), toTz);
}

export function getTimezoneOffsetHours(timezone: string = DEFAULT_CHURCH_TIMEZONE): number {
  const now = new Date();
  const zonedNow = toZonedTime(now, timezone);
  return (zonedNow.getTime() - now.getTime()) / (1000 * 60 * 60);
}

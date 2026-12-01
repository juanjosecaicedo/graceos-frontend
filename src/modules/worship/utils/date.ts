import { format, parseISO } from "date-fns";
import { enUS, es } from "date-fns/locale";

export function formatWorshipDateTime(raw: string, locale: string): string {
  try {
    const normalized = raw.includes("T") ? raw : raw.replace(" ", "T");
    const date = parseISO(normalized);
    return format(date, "EEE d MMM, p", { locale: locale === "en" ? enUS : es });
  } catch {
    return raw;
  }
}

export function formatWorshipDate(raw: string, locale: string): string {
  try {
    const normalized = raw.includes("T") ? raw : raw.replace(" ", "T");
    const date = parseISO(normalized);
    return format(date, "d MMM yyyy", { locale: locale === "en" ? enUS : es });
  } catch {
    return raw;
  }
}

export function formatFileSize(bytes: number | null): string {
  if (!bytes || bytes <= 0) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

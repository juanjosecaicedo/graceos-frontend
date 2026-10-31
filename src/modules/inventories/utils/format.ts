export function getIntlLocale(locale: string): string {
  return locale === "en" ? "en-US" : "es-ES";
}

export function formatInventoryDate(
  dateStr: string | null | undefined,
  locale: string
): string {
  if (!dateStr) return "";
  try {
    const date = dateStr.includes("T")
      ? new Date(dateStr)
      : new Date(`${dateStr}T00:00:00`);
    if (Number.isNaN(date.getTime())) return dateStr;
    return date.toLocaleDateString(getIntlLocale(locale), {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return dateStr;
  }
}

export function formatInventoryNumber(
  value: number | string | null | undefined,
  locale: string
): string {
  const num = Number(value ?? 0);
  if (Number.isNaN(num)) return "0";
  return num.toLocaleString(getIntlLocale(locale));
}


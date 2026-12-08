export function formatFileSize(bytes: number): string {
  if (!bytes) return "0 KB";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(k)), sizes.length - 1);
  return `${Math.round((bytes / Math.pow(k, i)) * 10) / 10} ${sizes[i]}`;
}

/** Laravel sends "YYYY-MM-DD HH:mm:ss"; the T keeps Safari from rejecting it. */
const toDate = (value: string) => new Date(value.includes("T") ? value : value.replace(" ", "T"));

/** Always an absolute short date, so the column reads and sorts the same everywhere. */
export function formatDate(value: string, locale: string): string {
  const date = toDate(value);
  if (isNaN(date.getTime())) return value;
  return date.toLocaleDateString(locale === "en" ? "en" : "es", { day: "2-digit", month: "short", year: "numeric" });
}

export function formatDateTime(value: string, locale: string): string {
  const date = toDate(value);
  if (isNaN(date.getTime())) return value;
  return date.toLocaleString(locale === "en" ? "en" : "es", { dateStyle: "long", timeStyle: "short" });
}

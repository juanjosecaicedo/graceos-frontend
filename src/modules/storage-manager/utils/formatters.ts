export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
}

export function formatDateStr(
  dateStr: string,
  locale: string,
  t: (key: string, opts?: Record<string, string | number>) => string
): string {
  try {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr;
    const diff = Date.now() - date.getTime();
    const seconds = Math.floor(diff / 1000);
    if (seconds < 60) return t("storage_manager.time_ago.just_now");
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return t("storage_manager.time_ago.min", { count: minutes });
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return t("storage_manager.time_ago.hours", { count: hours });
    const days = Math.floor(hours / 24);
    if (days < 30) return t("storage_manager.time_ago.days", { count: days });
    return date.toLocaleDateString(locale === "es" ? "es" : "en", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
}

export const CATEGORY_COLORS: Record<
  string,
  { bg: string; text: string; border: string }
> = {
  announcement: {
    bg: "bg-blue-500/10",
    text: "text-blue-600 dark:text-blue-400",
    border: "border-blue-500/20",
  },
  event: {
    bg: "bg-purple-500/10",
    text: "text-purple-600 dark:text-purple-400",
    border: "border-purple-500/20",
  },
  internal: {
    bg: "bg-slate-500/10",
    text: "text-slate-600 dark:text-slate-400",
    border: "border-slate-500/20",
  },
  campaign: {
    bg: "bg-orange-500/10",
    text: "text-orange-600 dark:text-orange-400",
    border: "border-orange-500/20",
  },
  testimony: {
    bg: "bg-emerald-500/10",
    text: "text-emerald-600 dark:text-emerald-400",
    border: "border-emerald-500/20",
  },
};

export const STATUS_CLASSES: Record<string, string> = {
  draft: "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30",
  published: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30",
  archived: "bg-slate-500/15 text-slate-700 dark:text-slate-400 border-slate-500/30",
};

export function stripHtml(html: string): string {
  // Inline tags leave no gap ("Mujeres</strong>."); blocks separate their text.
  return html
    .replace(/<\/?(?:strong|b|em|i|u|s|span|a|mark|code)\b[^>]*>/gi, "")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function formatRelativeTime(
  dateString: string | null,
  locale: string,
  t: (key: string, params?: Record<string, string | number>) => string,
): string {
  if (!dateString) return t("news.time.recently");
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return dateString;

  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  const localeTag = locale === "en" ? "en-US" : "es-CO";

  if (diffInSeconds < 60) return t("news.time.just_now");
  if (diffInSeconds < 3600) {
    return t("news.time.minutes_ago", { count: Math.floor(diffInSeconds / 60) });
  }
  if (diffInSeconds < 86400) {
    return t("news.time.hours_ago", { count: Math.floor(diffInSeconds / 3600) });
  }
  if (diffInSeconds < 172800) return t("news.time.yesterday");
  if (diffInSeconds < 604800) {
    return t("news.time.days_ago", { count: Math.floor(diffInSeconds / 86400) });
  }

  return date.toLocaleDateString(localeTag, { day: "numeric", month: "short" });
}


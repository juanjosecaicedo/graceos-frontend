import { format, isToday, isYesterday } from "date-fns";
import { es, enUS } from "date-fns/locale";

type TranslationFn = (key: string, params?: Record<string, string | number>) => string;

export function formatLastSeen(
  dateString?: string | null,
  isOnline?: boolean,
  t?: TranslationFn,
  locale: string = "es"
): string {
  if (isOnline) {
    return t ? t("chat.presence.online") : "En línea";
  }

  if (!dateString) {
    return t ? t("chat.presence.offline") : "Desconectado";
  }

  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return t ? t("chat.presence.offline") : "Desconectado";

    const timeStr = format(date, "HH:mm");
    const dateLocale = locale.startsWith("en") ? enUS : es;

    if (isToday(date)) {
      return t
        ? t("chat.presence.last_seen_today", { time: timeStr })
        : `Últ. vez hoy a las ${timeStr}`;
    }

    if (isYesterday(date)) {
      return t
        ? t("chat.presence.last_seen_yesterday", { time: timeStr })
        : `Últ. vez ayer a las ${timeStr}`;
    }

    // Within last 7 days
    const diffDays = Math.floor((Date.now() - date.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays < 7) {
      const dayName = format(date, "EEEE", { locale: dateLocale });
      return t
        ? t("chat.presence.last_seen_day", { day: dayName, time: timeStr })
        : `Últ. vez el ${dayName} a las ${timeStr}`;
    }

    const dateFormatted = format(date, "dd/MM/yyyy");
    return t
      ? t("chat.presence.last_seen_date", { date: dateFormatted, time: timeStr })
      : `Últ. vez el ${dateFormatted} a las ${timeStr}`;
  } catch {
    return t ? t("chat.presence.offline") : "Desconectado";
  }
}

export function formatMessageTime(dateString: string): string {
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "";
    return format(date, "HH:mm");
  } catch {
    return "";
  }
}

export function formatConversationTime(
  dateString?: string | null,
  t?: TranslationFn
): string {
  if (!dateString) return "";
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "";

    if (isToday(date)) {
      return format(date, "HH:mm");
    }

    if (isYesterday(date)) {
      return t ? t("chat.time.yesterday") : "Ayer";
    }

    return format(date, "dd/MM");
  } catch {
    return "";
  }
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

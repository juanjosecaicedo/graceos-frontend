import { format, isToday, isYesterday, formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";

export function formatLastSeen(dateString?: string | null, isOnline?: boolean): string {
  if (isOnline) {
    return "En línea";
  }

  if (!dateString) {
    return "Desconectado";
  }

  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "Desconectado";

    if (isToday(date)) {
      return `Últ. vez hoy a las ${format(date, "HH:mm")}`;
    }

    if (isYesterday(date)) {
      return `Últ. vez ayer a las ${format(date, "HH:mm")}`;
    }

    // Within last 7 days
    const diffDays = Math.floor((Date.now() - date.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays < 7) {
      return `Últ. vez el ${format(date, "EEEE 'a las' HH:mm", { locale: es })}`;
    }

    return `Últ. vez el ${format(date, "dd/MM/yyyy 'a las' HH:mm")}`;
  } catch {
    return "Desconectado";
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

export function formatConversationTime(dateString?: string | null): string {
  if (!dateString) return "";
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "";

    if (isToday(date)) {
      return format(date, "HH:mm");
    }

    if (isYesterday(date)) {
      return "Ayer";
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

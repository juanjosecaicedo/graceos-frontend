import { format, isToday, isYesterday } from "date-fns";
import { enUS, es } from "date-fns/locale";

type TranslationFn = (key: string) => string;

export function formatDayLabel(dateString: string, t: TranslationFn, locale: string): string {
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return "";
  if (isToday(date)) return t("chat.time.today");
  if (isYesterday(date)) return t("chat.time.yesterday");
  const isEnglish = locale.startsWith("en");
  return format(date, isEnglish ? "MMMM d, yyyy" : "d 'de' MMMM 'de' yyyy", { locale: isEnglish ? enUS : es });
}

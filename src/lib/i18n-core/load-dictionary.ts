import { defaultLocale, locales, type Locale } from "@/config/i18n";
import { namespaces } from "@/lang/namespaces";

export type Dictionary = Record<string, Record<string, unknown>>;

const resolveLocale = (locale: string): Locale =>
  (locales as readonly string[]).includes(locale) ? (locale as Locale) : defaultLocale;

export async function getDictionary(locale: string): Promise<Dictionary> {
  const lng = resolveLocale(locale);
  const entries = await Promise.all(
    namespaces.map(async (ns) => {
      const messages = await import(`@/lang/${lng}/${ns}.json`);
      return [ns, messages.default] as const;
    }),
  );
  return Object.fromEntries(entries);
}

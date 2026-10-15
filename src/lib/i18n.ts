import { getLocale } from "@/lib/locale";
import { TranslationKey } from "@/types/i18n";

const dictionaries: Record<string, () => Promise<Record<string, unknown>>> = {
  es: () => import("@/lang/es.json").then((module) => module.default),
  en: () => import("@/lang/en.json").then((module) => module.default),
};

export const getDictionary = async (locale: string) => {
  if (!dictionaries[locale]) {
    return dictionaries["es"]();
  }
  return dictionaries[locale]();
};

/**
 * Helper function to translate keys using dot notation.
 * Similar to Laravel's __() helper.
 * @param key The translation key (e.g., 'common.save')
 * @param params Optional parameters for replacement (e.g., { name: 'John' })
 * @param locale Optional locale override
 */
export async function __(
  key: TranslationKey | (string & {}),
  params: Record<string, string | number> = {},
  locale?: string
) {
  const currentLocale = locale || (await getLocale());
  const dictionary = await getDictionary(currentLocale);

  const keys = key.split(".");
  let value: unknown = dictionary;

  for (const k of keys) {
    value = (value as Record<string, unknown> | undefined)?.[k];
    if (value === undefined) return key;
  }

  if (typeof value !== "string") return key;

  // Replace parameters
  let result = value;
  for (const [param, val] of Object.entries(params)) {
    result = result.replace(new RegExp(`:${param}`, "g"), String(val));
  }

  return result;
}

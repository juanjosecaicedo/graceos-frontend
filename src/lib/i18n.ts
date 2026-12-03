import { getLocale } from "@/lib/locale";
import { getDictionary } from "@/lib/i18n-core/load-dictionary";
import { interpolate, splitKey, type TranslationParams } from "@/lib/i18n-core/translate";
import type { TranslationKey } from "@/types/i18n";

export { getDictionary };

/**
 * Helper function to translate keys using dot notation (server side).
 * @param key The translation key (e.g., 'common.save')
 * @param params Optional parameters for replacement (e.g., { name: 'John' })
 * @param locale Optional locale override
 */
export async function __(
  key: TranslationKey | (string & {}),
  params: TranslationParams = {},
  locale?: string
) {
  const dictionary = await getDictionary(locale || (await getLocale()));
  const { ns, path } = splitKey(key);
  const value = path
    .split(".")
    .reduce<unknown>(
      (node, part) => (node as Record<string, unknown> | undefined)?.[part],
      dictionary[ns]
    );

  return typeof value === "string" ? interpolate(value, params) : key;
}

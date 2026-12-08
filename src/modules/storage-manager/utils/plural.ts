import type { TFunction } from "@/context/i18n-context";

/** The project's t() has no plural rules: pick `<key>_one` or `<key>_other` by count. */
export const plural = (t: TFunction, key: string, count: number, params: Record<string, string | number> = {}) =>
  t(`${key}_${count === 1 ? "one" : "other"}`, { ...params, count });

"use client";

import React, { createContext, useCallback, useContext } from "react";
import { I18nProvider as NextI18nProvider, useT } from "next-i18next/client";
import { interpolate, splitKey, type TranslationParams } from "@/lib/i18n-core/translate";
import type { Dictionary } from "@/lib/i18n-core/load-dictionary";
import type { TranslationKey } from "@/types/i18n";

export type TFunction = (
  key: TranslationKey | (string & {}), // autocompletado estricto sin romper claves dinámicas
  params?: TranslationParams
) => string;

const LocaleContext = createContext<string | undefined>(undefined);

export function I18nProvider({
  children,
  locale,
  dictionary,
}: {
  children: React.ReactNode;
  locale: string;
  dictionary: Dictionary;
}) {
  return (
    <LocaleContext.Provider value={locale}>
      <NextI18nProvider language={locale} resources={{ [locale]: dictionary }}>
        {children}
      </NextI18nProvider>
    </LocaleContext.Provider>
  );
}

export function useTranslation() {
  const locale = useContext(LocaleContext);
  if (locale === undefined) {
    throw new Error("useTranslation must be used within an I18nProvider");
  }
  const { i18n } = useT();

  const t = useCallback<TFunction>(
    (key, params = {}) => {
      const { ns, path } = splitKey(key);
      const message = path ? i18n.getResource(locale, ns, path) : undefined;
      return typeof message === "string" ? interpolate(message, params) : key;
    },
    [i18n, locale]
  );

  return { locale, t };
}

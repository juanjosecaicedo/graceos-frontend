"use client";

import React, { createContext, useContext } from "react";
import { TranslationKey } from "@/types/i18n";

export type TFunction = (
  key: TranslationKey | (string & {}), // permite autocompletado estricto pero no rompe si se pasa un string dinámico
  params?: Record<string, string | number>
) => string;

interface I18nContextType {
  locale: string;
  t: TFunction;
}

const I18nContext = createContext<I18nContextType | undefined>(undefined);

export function I18nProvider({
  children,
  locale,
  dictionary,
}: {
  children: React.ReactNode;
  locale: string;
  dictionary: Record<string, unknown>;
}) {
  const t = React.useCallback((key: string, params: Record<string, string | number> = {}) => {
    const keys = key.split(".");
    let value: unknown = dictionary;

    for (const k of keys) {
      value = (value as Record<string, unknown> | undefined)?.[k];
      if (value === undefined) return key;
    }

    if (typeof value !== "string") return key;

    let result: string = value;
    for (const [param, val] of Object.entries(params)) {
      const stringVal = String(val);
      // Support :param style
      result = result.replace(new RegExp(`:${param}`, "g"), stringVal);
      // Support {param} style
      result = result.replace(new RegExp(`\\{${param}\\}`, "g"), stringVal);
    }

    return result;
  }, [dictionary]);

  return (
    <I18nContext.Provider value={{ locale, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useTranslation() {
  const context = useContext(I18nContext);
  if (context === undefined) {
    throw new Error("useTranslation must be used within an I18nProvider");
  }
  return context;
}

/**
 * Global-like helper for client components.
 * Note: This requires the context to be initialized.
 */
export const __ = (key: string, _params?: Record<string, string | number>) => {
  // This is a bit tricky for a global function in React.
  // Usually we'd use the hook.
  // But we can expose a singleton if needed, or just encourage using the hook.
  return key; // Placeholder, real logic is in the hook.
};

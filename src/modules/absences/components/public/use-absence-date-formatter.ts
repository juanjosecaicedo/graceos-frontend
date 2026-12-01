"use client"

import { useCallback } from "react"
import { format, parseISO } from "date-fns"
import { enUS, es } from "date-fns/locale"
import { useTranslation } from "@/context/i18n-context"

export function useAbsenceDateFormatter() {
  const { t, locale } = useTranslation()
  return useCallback(
    (dateStr?: string) => {
      if (!dateStr) return ""
      try {
        return format(parseISO(dateStr), t("absences.public.date_format"), { locale: locale === "en" ? enUS : es })
      } catch {
        return dateStr
      }
    },
    [t, locale],
  )
}


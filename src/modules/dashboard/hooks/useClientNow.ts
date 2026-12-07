import { useState, useSyncExternalStore } from "react"
import { enUS, es } from "date-fns/locale"
import { useTranslation } from "@/context/i18n-context"

const noop = () => () => {}

/** Fecha actual solo en el cliente, para no fijarla durante el prerender. */
export function useClientNow() {
  const isClient = useSyncExternalStore(noop, () => true, () => false)
  const [now] = useState(() => (typeof window === "undefined" ? null : new Date()))
  return isClient ? now : null
}

export function useDateLocale() {
  const { locale } = useTranslation()
  return locale === "es" ? es : enUS
}

import { useEffect, useRef } from "react"
import { usePathname } from "next/navigation"
import { useOptionalChurchScope } from "../context"
import { isUnscopedPage } from "../lib/navigation"

interface Options {
  value: unknown
  onChange: (churchId: number) => void
  disabled?: boolean
  /** El selector es un filtro: queda fijado a la sede activa. */
  asFilter?: boolean
}

/**
 * Precarga un selector vacío con la sede activa. No actúa en edición ni en
 * módulos globales, donde un valor vacío tiene significado propio.
 */
export function useScopedChurchValue({ value, onChange, disabled, asFilter }: Options) {
  const scope = useOptionalChurchScope()
  const churchId = scope?.churchId
  const pathname = usePathname()
  const skip = disabled || isUnscopedPage(pathname) || /\/(edit|editar)(\/|$)/.test(pathname)
  const onChangeRef = useRef(onChange)

  useEffect(() => {
    onChangeRef.current = onChange
  })

  useEffect(() => {
    if (skip || !churchId) return
    if (!value || (asFilter && Number(value) !== churchId)) onChangeRef.current(churchId)
  }, [skip, asFilter, churchId, value])

  return { isFixed: Boolean(asFilter && churchId), churches: scope?.churches ?? [] }
}

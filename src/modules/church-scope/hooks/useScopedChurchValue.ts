import { useEffect, useRef } from "react"
import { usePathname } from "next/navigation"
import { useOptionalChurchScope } from "../context"
import { isUnscopedPage } from "../lib/navigation"

interface Options {
  value: unknown
  onChange: (churchId: number) => void
  disabled?: boolean
}

/**
 * Precarga un selector vacío con la sede activa. No actúa en edición ni en
 * módulos globales, donde un valor vacío tiene significado propio.
 */
export function useScopedChurchValue({ value, onChange, disabled }: Options) {
  const churchId = useOptionalChurchScope()?.churchId
  const pathname = usePathname()
  const skip = disabled || isUnscopedPage(pathname) || /\/(edit|editar)(\/|$)/.test(pathname)
  const onChangeRef = useRef(onChange)

  useEffect(() => {
    onChangeRef.current = onChange
  })

  useEffect(() => {
    if (!skip && churchId && !value) onChangeRef.current(churchId)
  }, [skip, churchId, value])

  return churchId
}

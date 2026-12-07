import { useEffect } from "react"
import { useOptionalChurchScope } from "../context"

/**
 * Con una sede activa el filtro local desaparece, y se descarta un valor de otra
 * sede que venga en la URL (marcador o enlace compartido).
 */
export function useScopedChurchFilter<TValue, TChange extends (value?: number) => void>(
  value: TValue,
  onChange: TChange | undefined,
) {
  const activeId = useOptionalChurchScope()?.churchId
  const isForeign = Boolean(activeId && value && Number(value) !== activeId)

  useEffect(() => {
    if (isForeign) onChange?.(undefined)
  }, [isForeign, onChange])

  return {
    churchValue: activeId ? null : value,
    onChangeChurch: activeId ? undefined : onChange,
  }
}

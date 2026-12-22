"use client"

import { Dialog, DialogContent } from "@/components/ui/dialog"
import { useChurchScope } from "../../context"
import { ChurchPickerBody } from "./church-picker-body"

export interface ChurchPickerDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Sede marcada al abrir. */
  value?: number
  /** `undefined` = todas las sedes (solo con `allowAll`). */
  onSelect: (churchId?: number) => void
  /** Ofrece "Todas las sedes" (selector global del panel). */
  allowAll?: boolean
  description?: string
}

/**
 * Diálogo reutilizable para elegir sede: búsqueda, filtros por distrito y tipo,
 * recientes y lista agrupada por distrito. En móvil se muestra como hoja inferior.
 */
export function ChurchPickerDialog({ open, onOpenChange, ...props }: ChurchPickerDialogProps) {
  const { churches, meta } = useChurchScope()

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="flex h-[min(720px,calc(100dvh-2rem))] flex-col gap-0 overflow-hidden p-0 sm:max-w-xl max-sm:top-auto max-sm:bottom-0 max-sm:h-[90dvh] max-sm:max-w-full max-sm:translate-y-0 max-sm:rounded-b-none"
      >
        {/* Se monta al abrir: cada apertura empieza con filtros limpios. */}
        {open && <ChurchPickerBody {...props} churches={churches} meta={meta} onClose={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  )
}

"use client"

import type { ReactNode } from "react"
import { Check } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { useTranslation } from "@/context/i18n-context"
import { cn } from "@/lib/utils"
import type { UserChurch } from "@/modules/dashboard/types/scope"
import { churchInitials } from "../../lib/picker"

interface RowProps {
  church?: UserChurch
  /** Para filas que no son una sede (p. ej. "Todas las sedes"). */
  title?: string
  subtitle?: string
  icon?: ReactNode
  avatarClass: string
  selected: boolean
  isCurrent: boolean
  onPick: () => void
  onConfirm: () => void
}

/** Clic marca la sede; doble clic la confirma directamente. */
export function ChurchPickerRow({ church, title, subtitle, icon, avatarClass, selected, isCurrent, onPick, onConfirm }: RowProps) {
  const { t } = useTranslation()
  const name = church?.name ?? title ?? ""
  const detail = church ? church.city : subtitle
  const showType = church && church.type !== "church"

  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onPick}
      onDoubleClick={onConfirm}
      className={cn(
        "flex min-h-14 w-full items-center gap-3 rounded-lg border px-3 py-2 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring/50",
        selected ? "border-primary/40 bg-primary/5" : "border-transparent hover:bg-muted/60",
      )}
    >
      <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-lg text-[13px] font-semibold", avatarClass)} aria-hidden>
        {icon ?? churchInitials(name)}
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-sm font-medium" title={name}>
          {name}
        </span>
        {detail && <span className="truncate text-xs text-muted-foreground">{detail}</span>}
      </span>
      {isCurrent && (
        <Badge variant="secondary" className="bg-primary/10 text-primary">
          {t("dashboard.scope.picker.current")}
        </Badge>
      )}
      {showType && <Badge variant="outline">{t(`churches.types.${church.type}`)}</Badge>}
      <span className="flex size-5 shrink-0 items-center justify-center">
        {selected && <Check className="size-4 text-primary" aria-hidden />}
      </span>
    </button>
  )
}

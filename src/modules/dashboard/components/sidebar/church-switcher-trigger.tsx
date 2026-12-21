"use client"

import type { ComponentProps } from "react"
import { ChevronsUpDown, Church } from "lucide-react"
import { useTranslation } from "@/context/i18n-context"

interface TriggerProps extends ComponentProps<"button"> {
  name: string
  /** Texto secundario sobre el nombre (p. ej. el distrito). Por defecto, "Sede". */
  hint?: string
  /** Sin definir = sede fija, sin desplegable. */
  expanded?: boolean
}

export function ChurchSwitcherTrigger({ name, hint, expanded, ...props }: TriggerProps) {
  const { t } = useTranslation()
  const isStatic = expanded === undefined

  return (
    <button
      type="button"
      {...props}
      disabled={isStatic}
      aria-haspopup={isStatic ? undefined : "dialog"}
      aria-expanded={expanded}
      className="flex min-h-11 w-full items-center gap-2.5 rounded-[10px] border bg-muted/40 px-2.5 py-1.5 text-left outline-none transition-colors enabled:hover:bg-muted/70 focus-visible:ring-2 focus-visible:ring-ring/50 group-data-[collapsible=icon]:hidden"
    >
      <Church className="size-4 shrink-0 text-primary" />
      <span className="min-w-0 flex-1">
        <span className="block text-[11px] text-muted-foreground">{hint ?? t("dashboard.scope.label")}</span>
        <span className="block truncate text-[13px] font-medium" title={name}>
          {name}
        </span>
      </span>
      {!isStatic && <ChevronsUpDown className="size-3.5 shrink-0 text-muted-foreground" />}
    </button>
  )
}

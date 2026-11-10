import { cn } from "cn"
import type { TFunction } from "@/context/i18n-context"
import { getStatusLabel } from "../../utils/memberColumnFormatters"

interface MemberStatusBadgeProps {
  status: string
  t: TFunction
}

export const MemberStatusBadge = ({ status, t }: MemberStatusBadgeProps) => {
  const isActivo = status === "active" || status === "activo"
  const isInactivo = status === "inactive" || status === "inactivo"

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border text-nowrap",
        isActivo
          ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/25"
          : isInactivo
            ? "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/25"
            : "bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/25"
      )}
    >
      <span
        className={cn(
          "size-1.5 rounded-full shrink-0",
          isActivo
            ? "bg-emerald-500"
            : isInactivo
              ? "bg-amber-500"
              : "bg-blue-500"
        )}
      />
      {getStatusLabel(status, t)}
    </span>
  )
}


"use client"

import { CheckCircle2, Clock, XCircle } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { useTranslation } from "@/context/i18n-context"
import { ABSENCE_STATUS_LABELS, AbsenceStatus } from "../../types"

const STYLES: Record<AbsenceStatus, { className: string; icon: React.ReactNode; variant?: "outline" }> = {
  approved: { className: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30 font-semibold", icon: <CheckCircle2 className="h-3.5 w-3.5" /> },
  rejected: { className: "bg-destructive/15 text-destructive border-destructive/30 font-semibold", icon: <XCircle className="h-3.5 w-3.5" /> },
  cancelled: { className: "text-muted-foreground border-border font-medium", icon: <Clock className="h-3.5 w-3.5" />, variant: "outline" },
  requested: { className: "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30 font-semibold", icon: <Clock className="h-3.5 w-3.5" /> },
}

export function PublicStatusBadge({ status }: { status: AbsenceStatus }) {
  const { t } = useTranslation()
  const style = STYLES[status] ?? STYLES.requested
  return (
    <Badge variant={style.variant} className={`flex items-center gap-1 ${style.className}`}>
      {style.icon}
      <span>{t(ABSENCE_STATUS_LABELS[status] ?? status)}</span>
    </Badge>
  )
}


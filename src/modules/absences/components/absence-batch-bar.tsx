"use client"

import { CheckCircle2, X, XCircle } from "lucide-react"
import { PermissionGuard } from "@/components/auth/permission-guard"
import { Button } from "@/components/ui/button"
import { useTranslation } from "@/context/i18n-context"

interface Props {
  count: number
  onApprove: () => void
  onReject: () => void
  onClear: () => void
  disabled?: boolean
}

export function AbsenceBatchBar({ count, onApprove, onReject, onClear, disabled }: Props) {
  const { t } = useTranslation()
  if (count === 0) return null

  return (
    <PermissionGuard permissions={["approve_absences"]}>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/30 bg-primary/5 px-4 py-2.5">
        <span className="text-xs font-medium text-foreground">
          {t("absences.batch.selected_count", { count }).replace("{count}", String(count))}
        </span>
        <div className="flex items-center gap-2">
          <Button size="sm" onClick={onApprove} disabled={disabled}>
            <CheckCircle2 data-icon="inline-start" />
            {t("absences.batch.approve")}
          </Button>
          <Button size="sm" variant="destructive" onClick={onReject} disabled={disabled}>
            <XCircle data-icon="inline-start" />
            {t("absences.batch.reject")}
          </Button>
          <Button size="sm" variant="ghost" onClick={onClear} disabled={disabled}>
            <X data-icon="inline-start" />
            {t("absences.batch.clear")}
          </Button>
        </div>
      </div>
    </PermissionGuard>
  )
}


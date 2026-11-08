"use client"

import { useState } from "react"
import { AlertTriangle, CheckCircle2, XCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Textarea } from "@/components/ui/textarea"
import { useTranslation } from "@/context/i18n-context"
import { AbsenceResource } from "../types"

interface Props {
  absence?: AbsenceResource | null
  batchCount?: number
  mode: "approve" | "reject" | null
  isOpen: boolean
  onClose: () => void
  onApprove: () => Promise<void>
  onReject: (reason: string) => Promise<void>
  isLoading?: boolean
}

export function ApproveRejectDialog({ absence, batchCount, mode, isOpen, onClose, onApprove, onReject, isLoading }: Props) {
  const { t } = useTranslation()
  const [reason, setReason] = useState("")
  const [error, setError] = useState("")

  if (!mode || (!absence && !batchCount)) return null

  const a = absence?.attributes
  const description = a
    ? `${a.person_name || `ID #${a.absentable_id}`} • ${a.days_count} ${t("absences.days")} (${a.start_date} - ${a.end_date})`
    : t("absences.batch.selected_count", { count: batchCount ?? 0 }).replace("{count}", String(batchCount ?? 0))

  const close = () => { setReason(""); setError(""); onClose() }

  const handleConfirm = async () => {
    if (mode === "reject" && !reason.trim()) {
      setError(t("absences.dialogs.reject_reason_required"))
      return
    }
    try {
      if (mode === "approve") await onApprove()
      else await onReject(reason.trim())
      close()
    } catch {
      // Toasts handled in mutation hooks
    }
  }

  const isApprove = mode === "approve"

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && close()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-full ${isApprove ? "bg-emerald-500/10 text-emerald-600" : "bg-destructive/10 text-destructive"}`}>
              {isApprove ? <CheckCircle2 className="h-6 w-6" /> : <XCircle className="h-6 w-6" />}
            </div>
            <div>
              <DialogTitle className="text-lg">{isApprove ? t("absences.dialogs.approve_title") : t("absences.dialogs.reject_title")}</DialogTitle>
              <DialogDescription className="text-xs mt-0.5">{description}</DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="py-2 space-y-4 text-sm">
          {isApprove ? (
            <p className="text-muted-foreground flex items-start gap-2"><AlertTriangle className="size-4 shrink-0 mt-0.5 text-amber-500" />{t("absences.dialogs.approve_description")}</p>
          ) : (
            <Field data-invalid={!!error}>
              <FieldLabel htmlFor="rejection_reason">{t("absences.dialogs.rejection_reason_label")} *</FieldLabel>
              <Textarea id="rejection_reason" placeholder={t("absences.dialogs.rejection_reason_placeholder")} value={reason} onChange={(e) => { setReason(e.target.value); if (error) setError("") }} className="resize-none h-24" />
              {error && <FieldError>{error}</FieldError>}
            </Field>
          )}
          {a?.reason && (
            <div className="p-3 bg-muted/40 rounded-lg text-xs space-y-1">
              <span className="font-semibold text-muted-foreground">{t("absences.reason")}:</span>
              <p className="text-foreground">{a.reason}</p>
            </div>
          )}
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={close} disabled={isLoading}>{t("common.cancel")}</Button>
          <Button variant={isApprove ? "default" : "destructive"} onClick={handleConfirm} disabled={isLoading}>
            {isLoading ? t("common.processing") : isApprove ? t("absences.actions.approve") : t("absences.actions.reject")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

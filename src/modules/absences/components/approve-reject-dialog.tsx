"use client"

import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { useTranslation } from "@/context/i18n-context"
import { AbsenceResource } from "../types"
import { CheckCircle2, XCircle, AlertTriangle } from "lucide-react"

interface ApproveRejectDialogProps {
  absence: AbsenceResource | null
  mode: "approve" | "reject" | null
  isOpen: boolean
  onClose: () => void
  onApprove: (id: string | number) => Promise<void>
  onReject: (id: string | number, reason: string) => Promise<void>
  isLoading?: boolean
}

export function ApproveRejectDialog({
  absence,
  mode,
  isOpen,
  onClose,
  onApprove,
  onReject,
  isLoading,
}: ApproveRejectDialogProps) {
  const { t } = useTranslation()
  const [rejectionReason, setRejectionReason] = useState("")
  const [error, setError] = useState("")

  if (!absence || !mode) return null

  const person = absence.attributes.absentable?.data
  const fullName = person?.member?.data?.full_name
    ? person.member.data.full_name
    : person?.member?.data?.first_name
    ? `${person.member.data.first_name} ${person.member.data.last_name}`
    : `ID #${absence.attributes.absentable_id}`

  const handleConfirm = async () => {
    if (mode === "approve") {
      await onApprove(absence.id)
      onClose()
    } else {
      if (!rejectionReason.trim()) {
        setError(t("absences.dialogs.reject_reason_required"))
        return
      }
      await onReject(absence.id, rejectionReason.trim())
      setRejectionReason("")
      setError("")
      onClose()
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-3">
            {mode === "approve" ? (
              <div className="p-2.5 rounded-full bg-emerald-500/10 text-emerald-600">
                <CheckCircle2 className="h-6 w-6" />
              </div>
            ) : (
              <div className="p-2.5 rounded-full bg-destructive/10 text-destructive">
                <XCircle className="h-6 w-6" />
              </div>
            )}
            <div>
              <DialogTitle className="text-lg">
                {mode === "approve"
                  ? t("absences.dialogs.approve_title")
                  : t("absences.dialogs.reject_title")}
              </DialogTitle>
              <DialogDescription className="text-xs mt-0.5">
                {fullName} • {absence.attributes.days_count} {t("absences.days")} (
                {absence.attributes.start_date} - {absence.attributes.end_date})
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="py-2 space-y-4 text-sm">
          {mode === "approve" ? (
            <p className="text-muted-foreground">
              {t("absences.dialogs.approve_description")}
            </p>
          ) : (
            <div className="space-y-2">
              <Label htmlFor="rejection_reason" className="text-xs font-semibold">
                {t("absences.dialogs.rejection_reason_label")} *
              </Label>
              <Textarea
                id="rejection_reason"
                placeholder={t("absences.dialogs.rejection_reason_placeholder")}
                value={rejectionReason}
                onChange={(e) => {
                  setRejectionReason(e.target.value)
                  if (error) setError("")
                }}
                className="resize-none h-24"
              />
              {error && <p className="text-xs text-destructive">{error}</p>}
            </div>
          )}

          {absence.attributes.reason && (
            <div className="p-3 bg-muted/40 rounded-lg text-xs space-y-1">
              <span className="font-semibold text-muted-foreground">
                {t("absences.reason")}:
              </span>
              <p className="text-foreground">{absence.attributes.reason}</p>
            </div>
          )}
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={onClose} disabled={isLoading}>
            {t("common.cancel")}
          </Button>
          <Button
            variant={mode === "approve" ? "default" : "destructive"}
            onClick={handleConfirm}
            disabled={isLoading}
          >
            {isLoading
              ? t("common.processing")
              : mode === "approve"
              ? t("absences.actions.approve")
              : t("absences.actions.reject")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

"use client"

import { AlertCircle, Loader2 } from "lucide-react"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { useTranslation } from "@/context/i18n-context"
import type { AbsenceResource } from "../../types"
import { useAbsenceDateFormatter } from "./use-absence-date-formatter"

interface Props {
  absence: AbsenceResource | null
  isCancelling: boolean
  onClose: () => void
  onConfirm: () => void
}

export function PublicCancelDialog({ absence, isCancelling, onClose, onConfirm }: Props) {
  const { t } = useTranslation()
  const fmt = useAbsenceDateFormatter()
  const description = t("absences.public.cancel_description")
    .replace("{start}", fmt(absence?.attributes.start_date))
    .replace("{end}", fmt(absence?.attributes.end_date))

  return (
    <AlertDialog open={!!absence} onOpenChange={(open) => !open && onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-destructive" />
            {t("absences.public.cancel_title")}
          </AlertDialogTitle>
          <AlertDialogDescription className="text-sm">{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isCancelling}>{t("absences.public.back")}</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm} disabled={isCancelling} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
            {isCancelling ? (
              <span className="flex items-center gap-1.5"><Loader2 className="h-4 w-4 animate-spin" />{t("absences.public.cancelling")}</span>
            ) : (
              t("absences.public.confirm_cancel")
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}


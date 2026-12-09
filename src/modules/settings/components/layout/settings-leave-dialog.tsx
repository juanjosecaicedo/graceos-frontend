"use client"

import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { useTranslation } from "@/context/i18n-context"

interface Props {
  open: boolean
  onStay: () => void
  onLeave: () => void
}

export function SettingsLeaveDialog({ open, onStay, onLeave }: Props) {
  const { t } = useTranslation()

  return (
    <AlertDialog open={open} onOpenChange={(value) => { if (!value) onStay() }}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t("settings.leave.title")}</AlertDialogTitle>
          <AlertDialogDescription>{t("settings.leave.description")}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={onStay}>{t("settings.leave.stay")}</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={onLeave}>{t("settings.leave.leave")}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

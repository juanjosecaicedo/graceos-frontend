"use client";

import React from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useTranslation } from "@/context/i18n-context";

interface ActionDialogsProps {
  withdrawId: string | null;
  onWithdrawClose: () => void;
  onConfirmWithdraw: () => void;
  deleteId: string | null;
  onDeleteClose: () => void;
  onConfirmDelete: () => void;
}

export function VolunteerEnrollmentActionDialogs({
  withdrawId,
  onWithdrawClose,
  onConfirmWithdraw,
  deleteId,
  onDeleteClose,
  onConfirmDelete,
}: ActionDialogsProps) {
  const { t } = useTranslation();

  return (
    <>
      <AlertDialog open={!!withdrawId} onOpenChange={(open) => !open && onWithdrawClose()}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("volunteering.enrollments.dialogs.withdraw_title")}</AlertDialogTitle>
            <AlertDialogDescription>{t("volunteering.enrollments.dialogs.withdraw_desc")}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
            <AlertDialogAction onClick={onConfirmWithdraw}>
              {t("volunteering.enrollments.dialogs.withdraw_submit")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && onDeleteClose()}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("volunteering.enrollments.dialogs.delete_title")}</AlertDialogTitle>
            <AlertDialogDescription>{t("volunteering.enrollments.dialogs.delete_desc")}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
            <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={onConfirmDelete}>
              {t("volunteering.enrollments.dialogs.delete_submit")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}


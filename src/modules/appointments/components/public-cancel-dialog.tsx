"use client";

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

interface Props {
  appointmentId: string | number | null;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => Promise<void>;
  isCancelling: boolean;
  t: (key: string) => string;
}

export function PublicCancelDialog({
  appointmentId,
  onOpenChange,
  onConfirm,
  isCancelling,
  t,
}: Props) {
  return (
    <AlertDialog open={Boolean(appointmentId)} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="text-xl font-bold">
            {t("appointments.public.cancel_dialog_title")}
          </AlertDialogTitle>
          <AlertDialogDescription className="text-sm text-muted-foreground mt-2">
            {t("appointments.public.cancel_dialog_description")}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="mt-4">
          <AlertDialogCancel disabled={isCancelling}>
            {t("appointments.public.back")}
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            disabled={isCancelling}
            className="bg-destructive hover:bg-destructive/90 text-destructive-foreground"
          >
            {isCancelling ? t("appointments.public.cancelling") : t("appointments.public.confirm_cancel")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}


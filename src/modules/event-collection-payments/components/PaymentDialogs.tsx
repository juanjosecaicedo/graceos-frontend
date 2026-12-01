"use client";

import type { EventCollectionPaymentResource } from "../types";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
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
import { formatPrice } from "@/lib/utils";
import { getPaymentDisplayName } from "./paymentHelpers";
import { EventCollectionPaymentForm } from "./EventCollectionPaymentForm";

interface Props {
  event_collection_id: number;
  createOpen: boolean;
  onCreateOpenChange: (open: boolean) => void;
  editTarget: EventCollectionPaymentResource | null;
  onEditTargetChange: (target: EventCollectionPaymentResource | null) => void;
  deleteTarget: EventCollectionPaymentResource | null;
  onDeleteTargetChange: (target: EventCollectionPaymentResource | null) => void;
  onDeleteConfirm: () => void;
}

export function PaymentDialogs({
  event_collection_id,
  createOpen,
  onCreateOpenChange,
  editTarget,
  onEditTargetChange,
  deleteTarget,
  onDeleteTargetChange,
  onDeleteConfirm,
}: Props) {
  const { t } = useTranslation();

  return (
    <>
      <Dialog open={createOpen} onOpenChange={onCreateOpenChange}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{t("eventCollections.payments.form_create")}</DialogTitle>
            <DialogDescription>{t("eventCollections.payments.form_create_desc")}</DialogDescription>
          </DialogHeader>
          <div className="mt-2">
            <EventCollectionPaymentForm event_collection_id={event_collection_id} onSuccess={() => onCreateOpenChange(false)} />
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!editTarget} onOpenChange={(open) => !open && onEditTargetChange(null)}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{t("eventCollections.payments.form_edit")}</DialogTitle>
            <DialogDescription>{t("eventCollections.payments.form_edit_desc")}</DialogDescription>
          </DialogHeader>
          <div className="mt-2">
            {editTarget && (
              <EventCollectionPaymentForm event_collection_id={event_collection_id} initialData={editTarget} onSuccess={() => onEditTargetChange(null)} />
            )}
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && onDeleteTargetChange(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("eventCollections.payments.delete_title")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("eventCollections.payments.delete_desc", {
                amount: deleteTarget ? formatPrice(parseFloat(deleteTarget.attributes.amount)) : "",
                person: deleteTarget ? getPaymentDisplayName(deleteTarget) : "",
              })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
            <AlertDialogAction onClick={onDeleteConfirm} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              {t("common.delete")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

"use client";

import { EventCollectionItemResource } from "../../types";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { TFunction } from "@/context/i18n-context";
import { EventCollectionItemForm } from "../EventCollectionItemForm";

interface ItemDialogsProps {
  eventCollectionId: number;
  createOpen: boolean;
  editTarget: EventCollectionItemResource | null;
  deleteTarget: EventCollectionItemResource | null;
  onCreateOpenChange: (open: boolean) => void;
  onCloseEdit: () => void;
  onCloseDelete: () => void;
  onConfirmDelete: () => void;
  t: TFunction;
}

export function ItemDialogs({
  eventCollectionId,
  createOpen,
  editTarget,
  deleteTarget,
  onCreateOpenChange,
  onCloseEdit,
  onCloseDelete,
  onConfirmDelete,
  t,
}: ItemDialogsProps) {
  return (
    <>
      <Dialog open={createOpen} onOpenChange={onCreateOpenChange}>
        <DialogContent className="sm:max-w-[460px]">
          <DialogHeader>
            <DialogTitle>{t("eventCollections.items.form_create")}</DialogTitle>
            <DialogDescription>{t("eventCollections.items.form_create_desc")}</DialogDescription>
          </DialogHeader>
          <div className="mt-2">
            <EventCollectionItemForm event_collection_id={eventCollectionId} onSuccess={() => onCreateOpenChange(false)} />
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!editTarget} onOpenChange={(open) => !open && onCloseEdit()}>
        <DialogContent className="sm:max-w-[460px]">
          <DialogHeader>
            <DialogTitle>{t("eventCollections.items.form_edit")}</DialogTitle>
            <DialogDescription>{t("eventCollections.items.form_edit_desc")}</DialogDescription>
          </DialogHeader>
          <div className="mt-2">
            {editTarget && (
              <EventCollectionItemForm event_collection_id={eventCollectionId} initialData={editTarget} onSuccess={onCloseEdit} />
            )}
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && onCloseDelete()}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("eventCollections.items.delete_title")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("eventCollections.items.delete_desc", { name: deleteTarget?.attributes.name ?? "" })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
            <AlertDialogAction onClick={onConfirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              {t("common.delete")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

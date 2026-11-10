"use client";

import { EventCollectionResource } from "../../types";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { TFunction } from "@/context/i18n-context";
import { EventCollectionForm } from "../EventCollectionForm";

interface EventCollectionDialogsProps {
  editTarget: EventCollectionResource | null;
  deleteTarget: EventCollectionResource | null;
  onCloseEdit: () => void;
  onCloseDelete: () => void;
  onConfirmDelete: () => void;
  t: TFunction;
}

export function EventCollectionDialogs({
  editTarget,
  deleteTarget,
  onCloseEdit,
  onCloseDelete,
  onConfirmDelete,
  t,
}: EventCollectionDialogsProps) {
  return (
    <>
      <Dialog open={!!editTarget} onOpenChange={(open) => !open && onCloseEdit()}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{t("eventCollections.list.edit_title")}</DialogTitle>
            <DialogDescription>{t("eventCollections.list.edit_desc")}</DialogDescription>
          </DialogHeader>
          <div className="mt-4">
            {editTarget && <EventCollectionForm initialData={editTarget} onSuccess={onCloseEdit} />}
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && onCloseDelete()}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("eventCollections.list.delete_title")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("eventCollections.list.delete_desc", { name: deleteTarget?.attributes.name ?? "" })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={onConfirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {t("common.delete")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

"use client";

import { useState } from "react";
import {
  useEventCollectionItems,
  useDeleteEventCollectionItem,
} from "../hooks/useEventCollectionItems";
import { EventCollectionItemResource } from "../types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Pencil, Trash2, Package } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { toast } from "sonner";
import { useTranslation } from "@/context/i18n-context";
import { EventCollectionItemForm } from "./EventCollectionItemForm";

interface EventCollectionItemsTableProps {
  event_collection_id: number;
}

export function EventCollectionItemsTable({
  event_collection_id,
}: EventCollectionItemsTableProps) {
  const { t } = useTranslation();
  const { data, isLoading } = useEventCollectionItems({ event_collection_id });
  const deleteMutation = useDeleteEventCollectionItem();

  const [editTarget, setEditTarget] =
    useState<EventCollectionItemResource | null>(null);
  const [deleteTarget, setDeleteTarget] =
    useState<EventCollectionItemResource | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      toast.success(t("eventCollections.items.success_delete"), {
        position: "top-right",
      });
    } catch {
      toast.error(t("eventCollections.items.error_delete"), {
        position: "top-right",
      });
    } finally {
      setDeleteTarget(null);
    }
  };

  const items = data?.data ?? [];

  return (
    <>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold">
            {t("eventCollections.items.title")}
          </h3>
          <p className="text-sm text-muted-foreground">
            {t("eventCollections.items.subtitle")}
          </p>
        </div>
        <Button size="sm" onClick={() => setCreateOpen(true)}>
          <Plus data-icon="inline-start" aria-hidden="true" />
          {t("eventCollections.items.new")}
        </Button>
      </div>

      {isLoading ? (
        <div
          className="space-y-2"
          role="status"
          aria-label={t("common.loading")}
        >
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-48 rounded-lg border border-dashed gap-3">
          <Package
            className="size-10 text-muted-foreground"
            aria-hidden="true"
          />
          <div className="text-center">
            <p className="text-sm font-medium">
              {t("eventCollections.items.empty")}
            </p>
            <p className="text-xs text-muted-foreground">
              {t("eventCollections.items.empty_desc")}
            </p>
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setCreateOpen(true)}
          >
            <Plus data-icon="inline-start" aria-hidden="true" />
            {t("eventCollections.items.add")}
          </Button>
        </div>
      ) : (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("eventCollections.items.name")}</TableHead>
                <TableHead>{t("eventCollections.items.description")}</TableHead>
                <TableHead className="text-right">
                  {t("eventCollections.items.price")}
                </TableHead>
                <TableHead className="text-center">
                  {t("eventCollections.items.stock")}
                </TableHead>
                <TableHead className="text-right">
                  {t("eventCollections.items.actions")}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item: EventCollectionItemResource) => {
                const attrs = item.attributes;
                return (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">{attrs.name}</TableCell>
                    <TableCell className="text-muted-foreground text-sm max-w-[200px] truncate">
                      {attrs.description ?? "—"}
                    </TableCell>
                    <TableCell className="text-right font-semibold">
                      {formatPrice(parseFloat(attrs.price))}
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge variant={attrs.stock > 0 ? "default" : "secondary"}>
                        {attrs.stock}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={t("eventCollections.items.edit_aria", {
                            name: attrs.name,
                          })}
                          onClick={() => setEditTarget(item)}
                        >
                          <Pencil className="size-4" aria-hidden="true" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive hover:text-destructive"
                          aria-label={t("eventCollections.items.delete_aria", {
                            name: attrs.name,
                          })}
                          onClick={() => setDeleteTarget(item)}
                        >
                          <Trash2 className="size-4" aria-hidden="true" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Create dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-[460px]">
          <DialogHeader>
            <DialogTitle>{t("eventCollections.items.form_create")}</DialogTitle>
            <DialogDescription>
              {t("eventCollections.items.form_create_desc")}
            </DialogDescription>
          </DialogHeader>
          <div className="mt-2">
            <EventCollectionItemForm
              event_collection_id={event_collection_id}
              onSuccess={() => setCreateOpen(false)}
            />
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit dialog */}
      <Dialog
        open={!!editTarget}
        onOpenChange={(open) => !open && setEditTarget(null)}
      >
        <DialogContent className="sm:max-w-[460px]">
          <DialogHeader>
            <DialogTitle>{t("eventCollections.items.form_edit")}</DialogTitle>
            <DialogDescription>
              {t("eventCollections.items.form_edit_desc")}
            </DialogDescription>
          </DialogHeader>
          <div className="mt-2">
            {editTarget && (
              <EventCollectionItemForm
                event_collection_id={event_collection_id}
                initialData={editTarget}
                onSuccess={() => setEditTarget(null)}
              />
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t("eventCollections.items.delete_title")}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t("eventCollections.items.delete_desc", {
                name: deleteTarget?.attributes.name ?? "",
              })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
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

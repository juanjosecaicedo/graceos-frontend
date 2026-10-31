"use client";

import { useState } from "react";
import {
  useEventCollections,
  useDeleteEventCollection,
} from "../hooks/useEventCollections";
import { EventCollectionResource } from "../types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { Plus, Wallet, Calendar, Info, Pencil, Trash2 } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";
import { toast } from "sonner";
import { useTranslation } from "@/context/i18n-context";
import { EventCollectionForm } from "./EventCollectionForm";

interface EventCollectionListProps {
  onNew?: () => void;
}

export function EventCollectionList({ onNew }: EventCollectionListProps) {
  const { data, isLoading } = useEventCollections();
  const deleteMutation = useDeleteEventCollection();
  const { t } = useTranslation();

  const [editTarget, setEditTarget] =
    useState<EventCollectionResource | null>(null);
  const [deleteTarget, setDeleteTarget] =
    useState<EventCollectionResource | null>(null);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      toast.success(t("eventCollections.list.success_delete"), {
        position: "top-right",
      });
    } catch {
      toast.error(t("eventCollections.list.error_delete"), {
        position: "top-right",
      });
    } finally {
      setDeleteTarget(null);
    }
  };

  if (isLoading) {
    return (
      <div
        className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
        role="status"
        aria-label={t("common.loading")}
      >
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-[200px] w-full rounded-xl" />
        ))}
      </div>
    );
  }

  const eventCollections = data?.data ?? [];

  return (
    <>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {eventCollections.map((ec: EventCollectionResource) => {
          const attrs = ec.attributes;
          return (
            <Card key={ec.id} className="group relative overflow-hidden">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-lg font-semibold tracking-tight truncate pr-2">
                  {attrs.name}
                </CardTitle>
                <Badge variant={attrs.is_active ? "default" : "secondary"}>
                  {attrs.is_active
                    ? t("eventCollections.list.active")
                    : t("eventCollections.list.inactive")}
                </Badge>
              </CardHeader>

              <CardContent className="pt-4">
                <div className="flex flex-col gap-1">
                  <span className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
                    {t("eventCollections.list.total_goal")}
                  </span>
                  <div className="text-3xl font-bold">
                    {formatPrice(parseFloat(attrs.total_amount))}
                  </div>
                </div>

                <div className="mt-4 flex flex-col gap-2">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="size-4" aria-hidden="true" />
                    <span>
                      {t("eventCollections.list.created")}: {attrs.created_at}
                    </span>
                  </div>

                  {attrs.allow_installments > 1 && (
                    <div className="flex items-center gap-2 text-sm text-emerald-600 dark:text-emerald-400">
                      <Info className="size-4" aria-hidden="true" />
                      <span>
                        {attrs.allow_installments}{" "}
                        {t("eventCollections.list.allow_installments")}
                      </span>
                    </div>
                  )}

                  {attrs.event?.data && (
                    <p className="text-xs text-muted-foreground truncate">
                      {attrs.event.data.attributes.title}
                    </p>
                  )}
                </div>

                <div className="mt-4 flex gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    className="flex-1"
                    asChild
                  >
                    <Link href={`/event-collections/${ec.id}`}>
                      <Wallet data-icon="inline-start" aria-hidden="true" />
                      {t("eventCollections.list.payments")}
                    </Link>
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    aria-label={t("eventCollections.list.edit_aria", {
                      name: attrs.name,
                    })}
                    onClick={() => setEditTarget(ec)}
                  >
                    <Pencil data-icon="inline-start" aria-hidden="true" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    aria-label={t("eventCollections.list.delete_aria", {
                      name: attrs.name,
                    })}
                    onClick={() => setDeleteTarget(ec)}
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 data-icon="inline-start" aria-hidden="true" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}

        <Card
          role="button"
          tabIndex={0}
          aria-label={t("eventCollections.list.new_eventCollection")}
          className="flex h-full min-h-[240px] cursor-pointer flex-col items-center justify-center border-dashed bg-transparent transition-all hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring group"
          onClick={onNew}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onNew?.();
            }
          }}
        >
          <div className="flex flex-col items-center gap-4">
            <div className="rounded-full border p-4 transition-transform group-hover:scale-110">
              <Plus className="size-8" aria-hidden="true" />
            </div>
            <div className="text-center">
              <p className="font-semibold">
                {t("eventCollections.list.new_eventCollection")}
              </p>
              <p className="text-xs text-muted-foreground">
                {t("eventCollections.list.new_eventCollection_desc")}
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Edit dialog */}
      <Dialog
        open={!!editTarget}
        onOpenChange={(open) => !open && setEditTarget(null)}
      >
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{t("eventCollections.list.edit_title")}</DialogTitle>
            <DialogDescription>
              {t("eventCollections.list.edit_desc")}
            </DialogDescription>
          </DialogHeader>
          <div className="mt-4">
            {editTarget && (
              <EventCollectionForm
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
              {t("eventCollections.list.delete_title")}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t("eventCollections.list.delete_desc", {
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

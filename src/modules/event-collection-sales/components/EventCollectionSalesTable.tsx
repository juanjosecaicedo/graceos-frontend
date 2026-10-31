"use client";

import { useState } from "react";
import {
  useEventCollectionSales,
  useDeleteEventCollectionSale,
} from "../hooks/useEventCollectionSales";
import { EventCollectionSaleResource } from "../types";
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
import { Plus, Pencil, Trash2, ShoppingCart, User } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { toast } from "sonner";
import { useTranslation } from "@/context/i18n-context";
import { EventCollectionSaleForm } from "./EventCollectionSaleForm";

interface EventCollectionSalesTableProps {
  event_collection_id: number;
}

export function EventCollectionSalesTable({
  event_collection_id,
}: EventCollectionSalesTableProps) {
  const { t } = useTranslation();
  const { data, isLoading } = useEventCollectionSales({ event_collection_id });
  const deleteMutation = useDeleteEventCollectionSale();

  const [editTarget, setEditTarget] =
    useState<EventCollectionSaleResource | null>(null);
  const [deleteTarget, setDeleteTarget] =
    useState<EventCollectionSaleResource | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      toast.success(t("eventCollections.sales.success_delete"), {
        position: "top-right",
      });
    } catch {
      toast.error(t("eventCollections.sales.error_delete"), {
        position: "top-right",
      });
    } finally {
      setDeleteTarget(null);
    }
  };

  const getDisplayName = (sale: EventCollectionSaleResource) => {
    const attrs = sale.attributes;
    if (attrs.member?.data) {
      return `${attrs.member.data.first_name} ${attrs.member.data.last_name}`;
    }
    return attrs.person_name || "—";
  };

  const sales = data?.data ?? [];

  const totalRevenue = sales.reduce(
    (sum, s) => sum + parseFloat(s.attributes.total_price),
    0,
  );

  const totalUnits = sales.reduce((sum, s) => sum + s.attributes.quantity, 0);

  return (
    <>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold">
            {t("eventCollections.sales.title")}
          </h3>
          <p className="text-sm text-muted-foreground">
            {t("eventCollections.sales.subtitle")}
          </p>
        </div>
        <Button size="sm" onClick={() => setCreateOpen(true)}>
          <Plus data-icon="inline-start" aria-hidden="true" />
          {t("eventCollections.sales.new")}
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
      ) : sales.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-48 rounded-lg border border-dashed gap-3">
          <ShoppingCart
            className="size-10 text-muted-foreground"
            aria-hidden="true"
          />
          <div className="text-center">
            <p className="text-sm font-medium">
              {t("eventCollections.sales.empty")}
            </p>
            <p className="text-xs text-muted-foreground">
              {t("eventCollections.sales.empty_desc")}
            </p>
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setCreateOpen(true)}
          >
            <Plus data-icon="inline-start" aria-hidden="true" />
            {t("eventCollections.sales.new")}
          </Button>
        </div>
      ) : (
        <>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>
                    {t("eventCollections.sales.col_person")}
                  </TableHead>
                  <TableHead>{t("eventCollections.sales.col_item")}</TableHead>
                  <TableHead className="text-right">
                    {t("eventCollections.sales.col_quantity")}
                  </TableHead>
                  <TableHead className="text-right">
                    {t("eventCollections.sales.col_total")}
                  </TableHead>
                  <TableHead>{t("eventCollections.sales.col_date")}</TableHead>
                  <TableHead className="text-right">
                    {t("eventCollections.sales.col_actions")}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sales.map((sale: EventCollectionSaleResource) => {
                  const attrs = sale.attributes;
                  const displayName = getDisplayName(sale);
                  return (
                    <TableRow key={sale.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {attrs.member?.data ? (
                            <User
                              className="size-3.5 text-muted-foreground shrink-0"
                              aria-hidden="true"
                            />
                          ) : null}
                          <span className="font-medium text-sm">
                            {displayName}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        <Badge variant="outline">
                          #{attrs.event_collection_item_id}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <span className="font-medium">{attrs.quantity}</span>
                      </TableCell>
                      <TableCell className="text-right font-semibold">
                        {formatPrice(parseFloat(attrs.total_price))}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {attrs.sale_date}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={t("eventCollections.sales.edit_aria", {
                              person: displayName,
                            })}
                            onClick={() => setEditTarget(sale)}
                          >
                            <Pencil className="size-4" aria-hidden="true" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-destructive hover:text-destructive"
                            aria-label={t(
                              "eventCollections.sales.delete_aria",
                              { person: displayName },
                            )}
                            onClick={() => setDeleteTarget(sale)}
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

          {/* Summary footer */}
          <div className="flex justify-end mt-3 gap-6">
            <p className="text-sm text-muted-foreground">
              {t("eventCollections.sales.total_units")}:{" "}
              <span className="font-semibold text-foreground">
                {totalUnits}
              </span>
            </p>
            <p className="text-sm text-muted-foreground">
              {t("eventCollections.sales.total_revenue")}:{" "}
              <span className="font-semibold text-foreground">
                {formatPrice(totalRevenue)}
              </span>{" "}
              {sales.length === 1
                ? t("eventCollections.sales.count_singular", {
                    count: sales.length,
                  })
                : t("eventCollections.sales.count_plural", {
                    count: sales.length,
                  })}
            </p>
          </div>
        </>
      )}

      {/* Create dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{t("eventCollections.sales.form_create")}</DialogTitle>
            <DialogDescription>
              {t("eventCollections.sales.form_create_desc")}
            </DialogDescription>
          </DialogHeader>
          <div className="mt-2">
            <EventCollectionSaleForm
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
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{t("eventCollections.sales.form_edit")}</DialogTitle>
            <DialogDescription>
              {t("eventCollections.sales.form_edit_desc")}
            </DialogDescription>
          </DialogHeader>
          <div className="mt-2">
            {editTarget && (
              <EventCollectionSaleForm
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
              {t("eventCollections.sales.delete_title")}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t("eventCollections.sales.delete_desc", {
                amount: deleteTarget
                  ? formatPrice(parseFloat(deleteTarget.attributes.total_price))
                  : "",
                person: deleteTarget ? getDisplayName(deleteTarget) : "",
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

"use client";

import { useState } from "react";
import {
  useEventCollectionPayments,
  useDeleteEventCollectionPayment,
} from "../hooks/useEventCollectionPayments";
import {
  EventCollectionPaymentResource,
  PaymentMethod,
  PaymentStatus,
} from "../types";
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
import { Plus, Pencil, Trash2, Wallet, User } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { toast } from "sonner";
import { useTranslation } from "@/context/i18n-context";
import { EventCollectionPaymentForm } from "./EventCollectionPaymentForm";

interface EventCollectionPaymentsTableProps {
  event_collection_id: number;
}

export function EventCollectionPaymentsTable({
  event_collection_id,
}: EventCollectionPaymentsTableProps) {
  const { t } = useTranslation();
  const { data, isLoading } = useEventCollectionPayments({
    event_collection_id,
  });
  const deleteMutation = useDeleteEventCollectionPayment();

  const [editTarget, setEditTarget] =
    useState<EventCollectionPaymentResource | null>(null);
  const [deleteTarget, setDeleteTarget] =
    useState<EventCollectionPaymentResource | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const getMethodLabel = (method: PaymentMethod | string) => {
    switch (method) {
      case "cash":
        return t("eventCollections.payments.method_cash");
      case "transfer":
        return t("eventCollections.payments.method_transfer");
      case "card":
        return t("eventCollections.payments.method_card");
      case "check":
        return t("eventCollections.payments.method_check");
      case "other":
        return t("eventCollections.payments.method_other");
      default:
        return method;
    }
  };

  const getStatusLabel = (status: PaymentStatus | string) => {
    switch (status) {
      case "completed":
        return t("eventCollections.payments.status_completed");
      case "pending":
        return t("eventCollections.payments.status_pending");
      case "cancelled":
        return t("eventCollections.payments.status_cancelled");
      default:
        return status;
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      toast.success(t("eventCollections.payments.success_delete"), {
        position: "top-right",
      });
    } catch {
      toast.error(t("eventCollections.payments.error_delete"), {
        position: "top-right",
      });
    } finally {
      setDeleteTarget(null);
    }
  };

  const getDisplayName = (payment: EventCollectionPaymentResource) => {
    const attrs = payment.attributes;
    if (attrs.member?.data) {
      return `${attrs.member.data.first_name} ${attrs.member.data.last_name}`;
    }
    return attrs.person_name || "—";
  };

  const payments = data?.data ?? [];

  const totalAmount = payments.reduce(
    (sum, p) => sum + parseFloat(p.attributes.amount),
    0,
  );

  return (
    <>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold">
            {t("eventCollections.payments.title")}
          </h3>
          <p className="text-sm text-muted-foreground">
            {t("eventCollections.payments.subtitle")}
          </p>
        </div>
        <Button size="sm" onClick={() => setCreateOpen(true)}>
          <Plus data-icon="inline-start" aria-hidden="true" />
          {t("eventCollections.payments.new")}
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
      ) : payments.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-48 rounded-lg border border-dashed gap-3">
          <Wallet
            className="size-10 text-muted-foreground"
            aria-hidden="true"
          />
          <div className="text-center">
            <p className="text-sm font-medium">
              {t("eventCollections.payments.empty")}
            </p>
            <p className="text-xs text-muted-foreground">
              {t("eventCollections.payments.empty_desc")}
            </p>
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setCreateOpen(true)}
          >
            <Plus data-icon="inline-start" aria-hidden="true" />
            {t("eventCollections.payments.new")}
          </Button>
        </div>
      ) : (
        <>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>
                    {t("eventCollections.payments.col_person")}
                  </TableHead>
                  <TableHead className="text-right">
                    {t("eventCollections.payments.col_amount")}
                  </TableHead>
                  <TableHead>
                    {t("eventCollections.payments.col_method")}
                  </TableHead>
                  <TableHead>
                    {t("eventCollections.payments.col_date")}
                  </TableHead>
                  <TableHead>
                    {t("eventCollections.payments.col_status")}
                  </TableHead>
                  <TableHead>
                    {t("eventCollections.payments.col_notes")}
                  </TableHead>
                  <TableHead className="text-right">
                    {t("eventCollections.payments.col_actions")}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payments.map((payment: EventCollectionPaymentResource) => {
                  const attrs = payment.attributes;
                  const displayName = getDisplayName(payment);
                  return (
                    <TableRow key={payment.id}>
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
                      <TableCell className="text-right font-semibold">
                        {formatPrice(parseFloat(attrs.amount))}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {getMethodLabel(attrs.payment_method)}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {attrs.payment_date}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            attrs.status === "completed"
                              ? "default"
                              : attrs.status === "cancelled"
                                ? "destructive"
                                : "secondary"
                          }
                        >
                          {getStatusLabel(attrs.status)}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground max-w-[160px] truncate">
                        {attrs.notes ?? "—"}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={t(
                              "eventCollections.payments.edit_aria",
                              { person: displayName },
                            )}
                            onClick={() => setEditTarget(payment)}
                          >
                            <Pencil className="size-4" aria-hidden="true" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-destructive hover:text-destructive"
                            aria-label={t(
                              "eventCollections.payments.delete_aria",
                              { person: displayName },
                            )}
                            onClick={() => setDeleteTarget(payment)}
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

          {/* Total summary */}
          <div className="flex justify-end mt-3">
            <p className="text-sm text-muted-foreground">
              {t("eventCollections.payments.total_label")}:{" "}
              <span className="font-semibold text-foreground">
                {formatPrice(totalAmount)}
              </span>{" "}
              {payments.length === 1
                ? t("eventCollections.payments.count_singular", {
                    count: payments.length,
                  })
                : t("eventCollections.payments.count_plural", {
                    count: payments.length,
                  })}
            </p>
          </div>
        </>
      )}

      {/* Create dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>
              {t("eventCollections.payments.form_create")}
            </DialogTitle>
            <DialogDescription>
              {t("eventCollections.payments.form_create_desc")}
            </DialogDescription>
          </DialogHeader>
          <div className="mt-2">
            <EventCollectionPaymentForm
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
            <DialogTitle>
              {t("eventCollections.payments.form_edit")}
            </DialogTitle>
            <DialogDescription>
              {t("eventCollections.payments.form_edit_desc")}
            </DialogDescription>
          </DialogHeader>
          <div className="mt-2">
            {editTarget && (
              <EventCollectionPaymentForm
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
              {t("eventCollections.payments.delete_title")}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t("eventCollections.payments.delete_desc", {
                amount: deleteTarget
                  ? formatPrice(parseFloat(deleteTarget.attributes.amount))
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

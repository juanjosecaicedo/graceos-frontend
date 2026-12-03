"use client";

import { useState } from "react";
import { useEventCollectionPayments, useDeleteEventCollectionPayment } from "../hooks/useEventCollectionPayments";
import type { EventCollectionPaymentResource } from "../types";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus } from "lucide-react";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import { PaymentTableContent } from "./PaymentTableContent";
import { PaymentDialogs } from "./PaymentDialogs";
import { PaymentTableEmpty } from "./PaymentTableEmpty";

interface EventCollectionPaymentsTableProps {
  event_collection_id: number;
}

export function EventCollectionPaymentsTable({ event_collection_id }: EventCollectionPaymentsTableProps) {
  const { t } = useTranslation();
  const { data, isLoading } = useEventCollectionPayments({ event_collection_id });
  const deleteMutation = useDeleteEventCollectionPayment();

  const [editTarget, setEditTarget] = useState<EventCollectionPaymentResource | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<EventCollectionPaymentResource | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const payments = data?.data ?? [];
  const totalAmount = payments.reduce((sum, p) => sum + parseFloat(p.attributes.amount), 0);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      toast.success(t("eventCollections.payments.success_delete"), { position: "top-right" });
    } catch {
      toast.error(t("eventCollections.payments.error_delete"), { position: "top-right" });
    } finally {
      setDeleteTarget(null);
    }
  };

  return (
    <>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold">{t("eventCollections.payments.title")}</h3>
          <p className="text-sm text-muted-foreground">{t("eventCollections.payments.subtitle")}</p>
        </div>
        <Button size="sm" onClick={() => setCreateOpen(true)}>
          <Plus data-icon="inline-start" aria-hidden="true" />
          {t("eventCollections.payments.new")}
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-2" role="status" aria-label={t("common.loading")}>
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-12 w-full" />)}
        </div>
      ) : payments.length === 0 ? (
        <PaymentTableEmpty onCreateClick={() => setCreateOpen(true)} />
      ) : (
        <PaymentTableContent payments={payments} totalAmount={totalAmount} onEdit={setEditTarget} onDelete={setDeleteTarget} />
      )}

      <PaymentDialogs
        event_collection_id={event_collection_id}
        createOpen={createOpen}
        onCreateOpenChange={setCreateOpen}
        editTarget={editTarget}
        onEditTargetChange={setEditTarget}
        deleteTarget={deleteTarget}
        onDeleteTargetChange={setDeleteTarget}
        onDeleteConfirm={handleDelete}
      />
    </>
  );
}

"use client";

import { useState } from "react";
import { useEventCollectionSales, useDeleteEventCollectionSale } from "../hooks/useEventCollectionSales";
import type { EventCollectionSaleResource } from "../types";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, ShoppingCart } from "lucide-react";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import { SaleTableContent } from "./SaleTableContent";
import { SaleDialogs } from "./SaleDialogs";

interface EventCollectionSalesTableProps {
  event_collection_id: number;
}

export function EventCollectionSalesTable({ event_collection_id }: EventCollectionSalesTableProps) {
  const { t } = useTranslation();
  const { data, isLoading } = useEventCollectionSales({ event_collection_id });
  const deleteMutation = useDeleteEventCollectionSale();

  const [editTarget, setEditTarget] = useState<EventCollectionSaleResource | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<EventCollectionSaleResource | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const sales = data?.data ?? [];
  const totalRevenue = sales.reduce((sum, s) => sum + parseFloat(s.attributes.total_price), 0);
  const totalUnits = sales.reduce((sum, s) => sum + s.attributes.quantity, 0);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      toast.success(t("eventCollections.sales.success_delete"), { position: "top-right" });
    } catch {
      toast.error(t("eventCollections.sales.error_delete"), { position: "top-right" });
    } finally {
      setDeleteTarget(null);
    }
  };

  return (
    <>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold">{t("eventCollections.sales.title")}</h3>
          <p className="text-sm text-muted-foreground">{t("eventCollections.sales.subtitle")}</p>
        </div>
        <Button size="sm" onClick={() => setCreateOpen(true)}>
          <Plus data-icon="inline-start" aria-hidden="true" />
          {t("eventCollections.sales.new")}
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-2" role="status" aria-label={t("common.loading")}>
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-12 w-full" />)}
        </div>
      ) : sales.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-48 rounded-lg border border-dashed gap-3">
          <ShoppingCart className="size-10 text-muted-foreground" aria-hidden="true" />
          <div className="text-center">
            <p className="text-sm font-medium">{t("eventCollections.sales.empty")}</p>
            <p className="text-xs text-muted-foreground">{t("eventCollections.sales.empty_desc")}</p>
          </div>
          <Button size="sm" variant="outline" onClick={() => setCreateOpen(true)}>
            <Plus data-icon="inline-start" aria-hidden="true" />
            {t("eventCollections.sales.new")}
          </Button>
        </div>
      ) : (
        <SaleTableContent sales={sales} totalRevenue={totalRevenue} totalUnits={totalUnits} onEdit={setEditTarget} onDelete={setDeleteTarget} />
      )}

      <SaleDialogs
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

"use client";

import { useState } from "react";
import { useEventCollectionItems, useDeleteEventCollectionItem } from "../hooks/useEventCollectionItems";
import { EventCollectionItemResource } from "../types";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Package, Plus } from "lucide-react";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import { ItemTableRows } from "./table/ItemTableRows";
import { ItemDialogs } from "./table/ItemDialogs";

interface EventCollectionItemsTableProps {
  event_collection_id: number;
}

export function EventCollectionItemsTable({ event_collection_id }: EventCollectionItemsTableProps) {
  const { t } = useTranslation();
  const { data, isLoading } = useEventCollectionItems({ event_collection_id });
  const deleteMutation = useDeleteEventCollectionItem();

  const [editTarget, setEditTarget] = useState<EventCollectionItemResource | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<EventCollectionItemResource | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      toast.success(t("eventCollections.items.success_delete"), { position: "top-right" });
    } catch {
      toast.error(t("eventCollections.items.error_delete"), { position: "top-right" });
    } finally {
      setDeleteTarget(null);
    }
  };

  const items = data?.data ?? [];

  return (
    <>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold">{t("eventCollections.items.title")}</h3>
          <p className="text-sm text-muted-foreground">{t("eventCollections.items.subtitle")}</p>
        </div>
        <Button size="sm" onClick={() => setCreateOpen(true)}>
          <Plus data-icon="inline-start" aria-hidden="true" />
          {t("eventCollections.items.new")}
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-2" role="status" aria-label={t("common.loading")}>
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-12 w-full" />)}
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-48 rounded-lg border border-dashed gap-3">
          <Package className="size-10 text-muted-foreground" aria-hidden="true" />
          <div className="text-center">
            <p className="text-sm font-medium">{t("eventCollections.items.empty")}</p>
            <p className="text-xs text-muted-foreground">{t("eventCollections.items.empty_desc")}</p>
          </div>
          <Button size="sm" variant="outline" onClick={() => setCreateOpen(true)}>
            <Plus data-icon="inline-start" aria-hidden="true" />
            {t("eventCollections.items.add")}
          </Button>
        </div>
      ) : (
        <ItemTableRows items={items} onEdit={setEditTarget} onDelete={setDeleteTarget} t={t} />
      )}

      <ItemDialogs
        eventCollectionId={event_collection_id}
        createOpen={createOpen}
        editTarget={editTarget}
        deleteTarget={deleteTarget}
        onCreateOpenChange={setCreateOpen}
        onCloseEdit={() => setEditTarget(null)}
        onCloseDelete={() => setDeleteTarget(null)}
        onConfirmDelete={handleDelete}
        t={t}
      />
    </>
  );
}

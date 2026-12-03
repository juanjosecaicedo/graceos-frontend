"use client";

import { useState } from "react";
import { useEventCollections, useDeleteEventCollection } from "../hooks/useEventCollections";
import { EventCollectionResource } from "../types";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus } from "lucide-react";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import { EventCollectionCard } from "./list/EventCollectionCard";
import { EventCollectionDialogs } from "./list/EventCollectionDialogs";

interface EventCollectionListProps {
  onNew?: () => void;
}

export function EventCollectionList({ onNew }: EventCollectionListProps) {
  const { data, isLoading } = useEventCollections();
  const deleteMutation = useDeleteEventCollection();
  const { t } = useTranslation();

  const [editTarget, setEditTarget] = useState<EventCollectionResource | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<EventCollectionResource | null>(null);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      toast.success(t("eventCollections.list.success_delete"), { position: "top-right" });
    } catch {
      toast.error(t("eventCollections.list.error_delete"), { position: "top-right" });
    } finally {
      setDeleteTarget(null);
    }
  };

  if (isLoading) {
    return (
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3" role="status" aria-label={t("common.loading")}>
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-[200px] w-full rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {(data?.data ?? []).map((ec) => (
          <EventCollectionCard key={ec.id} ec={ec} onEdit={setEditTarget} onDelete={setDeleteTarget} t={t} />
        ))}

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
              <p className="font-semibold">{t("eventCollections.list.new_eventCollection")}</p>
              <p className="text-xs text-muted-foreground">{t("eventCollections.list.new_eventCollection_desc")}</p>
            </div>
          </div>
        </Card>
      </div>

      <EventCollectionDialogs
        editTarget={editTarget}
        deleteTarget={deleteTarget}
        onCloseEdit={() => setEditTarget(null)}
        onCloseDelete={() => setDeleteTarget(null)}
        onConfirmDelete={handleDelete}
        t={t}
      />
    </>
  );
}

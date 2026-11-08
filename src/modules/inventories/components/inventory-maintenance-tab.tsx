"use client";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/context/i18n-context";
import { Plus, Wrench } from "lucide-react";
import { useMaintenanceTabState } from "../hooks/useMaintenanceTabState";
import { InventoryMaintenanceResource } from "../types";
import { InventoryEvidenceModal } from "./inventory-evidence-modal";
import { MaintenanceDeleteDialog } from "./maintenance-delete-dialog";
import { MaintenanceItemCard } from "./maintenance-item-card";
import { MaintenanceTabFilters } from "./maintenance-tab-filters";

interface InventoryMaintenanceTabProps {
  inventoryId: string | number;
  onNewMaintenanceClick: () => void;
  onEditMaintenanceClick: (maintenance: InventoryMaintenanceResource) => void;
}

export function InventoryMaintenanceTab({
  inventoryId,
  onNewMaintenanceClick,
  onEditMaintenanceClick,
}: InventoryMaintenanceTabProps) {
  const { t } = useTranslation();
  const state = useMaintenanceTabState(inventoryId);

  return (
    <div className="space-y-4 pt-2">
      <MaintenanceTabFilters
        filters={state.filters}
        onFilterChange={state.setFilters}
        onNewMaintenanceClick={onNewMaintenanceClick}
      />

      {state.isLoading ? (
        <div className="space-y-3" aria-busy="true">
          <Skeleton className="h-24 w-full rounded-xl" />
          <Skeleton className="h-24 w-full rounded-xl" />
          <Skeleton className="h-24 w-full rounded-xl" />
        </div>
      ) : state.maintenances.length === 0 ? (
        <div className="text-center py-12 px-4 border border-dashed rounded-xl bg-muted/10 space-y-3">
          <div className="size-10 rounded-full bg-primary/10 text-primary mx-auto flex items-center justify-center">
            <Wrench className="size-5" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-semibold">
              {t("inventories.maintenances.empty.title")}
            </p>
            <p className="text-xs text-muted-foreground max-w-sm mx-auto">
              {t("inventories.maintenances.empty.description")}
            </p>
          </div>
          <Button
            variant="default"
            size="sm"
            onClick={onNewMaintenanceClick}
            className="text-xs gap-1.5 mt-2"
          >
            <Plus className="size-3.5" aria-hidden="true" />
            {t("inventories.maintenances.register_button")}
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {state.maintenances.map((m) => (
            <MaintenanceItemCard
              key={m.id}
              maintenance={m}
              onEdit={() => onEditMaintenanceClick(m)}
              onDelete={() => state.setMaintenanceToDelete(m.id)}
              onOpenEvidence={() => state.handleOpenEvidence(m)}
            />
          ))}
        </div>
      )}

      <MaintenanceDeleteDialog
        open={state.maintenanceToDelete !== null}
        onOpenChange={(open) => !open && state.setMaintenanceToDelete(null)}
        onConfirm={state.handleConfirmDelete}
      />

      <InventoryEvidenceModal
        open={state.evidenceModalOpen}
        onOpenChange={state.setEvidenceModalOpen}
        evidenceUrl={state.activeEvidence.url}
        fileName={state.activeEvidence.fileName}
        title={state.activeEvidence.title}
      />
    </div>
  );
}

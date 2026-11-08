"use client";

import { InventoryMaintenanceResource } from "../types";
import { MaintenanceCardFooter } from "./maintenance-card-footer";
import { MaintenanceCardHeader } from "./maintenance-card-header";

interface MaintenanceItemCardProps {
  maintenance: InventoryMaintenanceResource;
  onEdit: () => void;
  onDelete: () => void;
  onOpenEvidence: () => void;
}

export function MaintenanceItemCard({
  maintenance,
  onEdit,
  onDelete,
  onOpenEvidence,
}: MaintenanceItemCardProps) {
  const notes = maintenance.attributes.notes;

  return (
    <div className="rounded-xl border bg-card p-4 transition-all hover:shadow-sm space-y-3">
      <MaintenanceCardHeader
        maintenance={maintenance}
        onEdit={onEdit}
        onDelete={onDelete}
        onOpenEvidence={onOpenEvidence}
      />
      {notes && (
        <p className="text-xs text-muted-foreground bg-muted/30 rounded-lg p-2.5">
          {notes}
        </p>
      )}
      <MaintenanceCardFooter
        maintenance={maintenance}
        onOpenEvidence={onOpenEvidence}
      />
    </div>
  );
}

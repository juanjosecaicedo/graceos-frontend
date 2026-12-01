"use client";

import { Sheet, SheetContent } from "@/components/ui/sheet";
import { InventoryMaintenanceResource } from "../types";
import { MaintenanceSheetForm } from "./maintenance-sheet-form";

interface InventoryMaintenanceFormSheetProps {
  churchId: number;
  inventoryId: string | number;
  inventoryName: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  maintenanceToEdit?: InventoryMaintenanceResource | null;
}

export function InventoryMaintenanceFormSheet({
  churchId,
  inventoryId,
  inventoryName,
  open,
  onOpenChange,
  maintenanceToEdit,
}: InventoryMaintenanceFormSheetProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-xl w-full flex flex-col p-0">
        {open && (
          <MaintenanceSheetForm
            key={maintenanceToEdit ? `edit-${maintenanceToEdit.id}` : "create"}
            churchId={churchId}
            inventoryId={inventoryId}
            inventoryName={inventoryName}
            onClose={() => onOpenChange(false)}
            maintenanceToEdit={maintenanceToEdit}
          />
        )}
      </SheetContent>
    </Sheet>
  );
}

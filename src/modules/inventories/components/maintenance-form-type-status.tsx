"use client";

import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTranslation } from "@/context/i18n-context";
import {
  InventoryMaintenanceStatus,
  InventoryMaintenanceType,
} from "../types";

interface MaintenanceFormTypeStatusProps {
  type: InventoryMaintenanceType;
  status: InventoryMaintenanceStatus;
  onTypeChange: (type: InventoryMaintenanceType) => void;
  onStatusChange: (status: InventoryMaintenanceStatus) => void;
}

export function MaintenanceFormTypeStatus({
  type,
  status,
  onTypeChange,
  onStatusChange,
}: MaintenanceFormTypeStatusProps) {
  const { t } = useTranslation();

  return (
    <div className="grid grid-cols-2 gap-3">
      <div className="space-y-1.5">
        <Label htmlFor="maint-type" className="text-xs font-medium">
          {t("inventories.maintenance_sheet.fields.type")}
        </Label>
        <Select
          value={type}
          onValueChange={(val) => onTypeChange(val as InventoryMaintenanceType)}
        >
          <SelectTrigger id="maint-type" className="h-9 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="preventive">
              {t("inventories.maintenances.types_full.preventive")}
            </SelectItem>
            <SelectItem value="corrective">
              {t("inventories.maintenances.types_full.corrective")}
            </SelectItem>
            <SelectItem value="inspection">
              {t("inventories.maintenances.types_full.inspection")}
            </SelectItem>
            <SelectItem value="emergency">
              {t("inventories.maintenances.types_full.emergency")}
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="maint-status" className="text-xs font-medium">
          {t("inventories.maintenance_sheet.fields.status")}
        </Label>
        <Select
          value={status}
          onValueChange={(val) =>
            onStatusChange(val as InventoryMaintenanceStatus)
          }
        >
          <SelectTrigger id="maint-status" className="h-9 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="completed">
              {t("inventories.maintenances.statuses.completed")}
            </SelectItem>
            <SelectItem value="in_progress">
              {t("inventories.maintenances.statuses.in_progress")}
            </SelectItem>
            <SelectItem value="scheduled">
              {t("inventories.maintenances.statuses.scheduled")}
            </SelectItem>
            <SelectItem value="cancelled">
              {t("inventories.maintenances.statuses.cancelled")}
            </SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}

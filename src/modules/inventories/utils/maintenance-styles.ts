import {
  InventoryMaintenanceStatus,
  InventoryMaintenanceType,
} from "../types";

export const MAINTENANCE_TYPE_VARIANT: Record<
  InventoryMaintenanceType,
  "default" | "secondary" | "outline" | "destructive"
> = {
  preventive: "default",
  corrective: "destructive",
  inspection: "secondary",
  emergency: "destructive",
};

export const MAINTENANCE_STATUS_COLOR: Record<
  InventoryMaintenanceStatus,
  string
> = {
  completed:
    "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200",
  in_progress: "text-blue-600 bg-blue-50 dark:bg-blue-950/40 border-blue-200",
  scheduled: "text-amber-600 bg-amber-50 dark:bg-amber-950/40 border-amber-200",
  cancelled: "text-zinc-500 bg-zinc-50 dark:bg-zinc-900 border-zinc-200",
};


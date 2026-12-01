"use client";

import { Badge } from "@/components/ui/badge";
import { useTranslation } from "@/context/i18n-context";
import { Calendar } from "lucide-react";
import { InventoryMaintenanceResource } from "../types";
import { formatInventoryDate, formatInventoryNumber } from "../utils/format";
import {
  MAINTENANCE_STATUS_COLOR,
  MAINTENANCE_TYPE_VARIANT,
} from "../utils/maintenance-styles";
import { MaintenanceCardActions } from "./maintenance-card-actions";

interface MaintenanceCardHeaderProps {
  maintenance: InventoryMaintenanceResource;
  onEdit: () => void;
  onDelete: () => void;
  onOpenEvidence: () => void;
}

export function MaintenanceCardHeader({
  maintenance,
  onEdit,
  onDelete,
  onOpenEvidence,
}: MaintenanceCardHeaderProps) {
  const { t, locale } = useTranslation();
  const attr = maintenance.attributes;
  const typeVar = MAINTENANCE_TYPE_VARIANT[attr.type] ?? "outline";
  const typeLbl =
    attr.type in MAINTENANCE_TYPE_VARIANT
      ? t(`inventories.maintenances.types.${attr.type}`)
      : attr.type_label || attr.type;
  const statusCl =
    MAINTENANCE_STATUS_COLOR[attr.status] ?? "text-zinc-600 bg-zinc-100";
  const statusLbl =
    attr.status in MAINTENANCE_STATUS_COLOR
      ? t(`inventories.maintenances.statuses.${attr.status}`)
      : attr.status_label || attr.status;

  return (
    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
      <div className="space-y-1">
        <div className="flex items-center gap-2 flex-wrap">
          <span
            className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${statusCl}`}
          >
            {statusLbl}
          </span>
          <Badge variant={typeVar} className="text-[10px] px-2 py-0">
            {typeLbl}
          </Badge>
          <span className="text-[11px] text-muted-foreground flex items-center gap-1 font-medium">
            <Calendar className="size-3" aria-hidden="true" />
            {formatInventoryDate(attr.performed_at, locale)}
          </span>
        </div>
        <h4 className="text-sm font-semibold text-foreground pt-0.5">
          {attr.title}
        </h4>
      </div>
      <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
        {attr.has_expense && (
          <div className="text-right">
            <span className="text-[10px] uppercase font-mono font-semibold text-muted-foreground block">
              {t("inventories.maintenances.cost")}
            </span>
            <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
              ${formatInventoryNumber(attr.expense_amount || 0, locale)}
            </span>
          </div>
        )}
        <MaintenanceCardActions
          title={attr.title}
          hasEvidence={Boolean(attr.evidence_url)}
          onEdit={onEdit}
          onDelete={onDelete}
          onOpenEvidence={onOpenEvidence}
        />
      </div>
    </div>
  );
}

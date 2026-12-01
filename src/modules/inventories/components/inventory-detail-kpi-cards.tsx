"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Coins, DollarSign, Sparkles, Wrench } from "lucide-react";
import { formatInventoryDate, formatInventoryNumber } from "../utils/format";
import { InventoryAttributes } from "../types";

interface Props {
  attr: InventoryAttributes;
  acquisitionValue: number;
  totalExpenses: number;
  tco: number;
  maintenancesCount: number;
  locale: string;
  t: (key: string, values?: Record<string, string | number>) => string;
}

export function InventoryDetailKpiCards({
  attr, acquisitionValue, totalExpenses, tco, maintenancesCount, locale, t,
}: Props) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card className="shadow-none">
        <CardContent className="p-4 space-y-1">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-[11px] font-mono font-medium uppercase tracking-wider">{t("inventories.detail.kpi.acquisition_value")}</span>
            <Coins className="size-4 text-primary/70" />
          </div>
          <p className="text-xl font-bold text-foreground tabular-nums">${formatInventoryNumber(acquisitionValue, locale)}</p>
          <p className="text-[11px] text-muted-foreground">
            {attr.acquisition_date ? t("inventories.detail.kpi.purchased_on", { date: formatInventoryDate(attr.acquisition_date, locale) }) : t("inventories.detail.kpi.no_date_recorded")}
          </p>
        </CardContent>
      </Card>

      <Card className="shadow-none">
        <CardContent className="p-4 space-y-1">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-[11px] font-mono font-medium uppercase tracking-wider">{t("inventories.detail.kpi.maintenance_expenses")}</span>
            <DollarSign className="size-4 text-emerald-600" />
          </div>
          <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">${formatInventoryNumber(totalExpenses, locale)}</p>
          <p className="text-[11px] text-muted-foreground">
            {maintenancesCount === 1 ? t("inventories.detail.kpi.interventions_recorded_one", { count: maintenancesCount }) : t("inventories.detail.kpi.interventions_recorded_other", { count: maintenancesCount })}
          </p>
        </CardContent>
      </Card>

      <Card className="shadow-none">
        <CardContent className="p-4 space-y-1">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-[11px] font-mono font-medium uppercase tracking-wider">{t("inventories.detail.kpi.tco")}</span>
            <Sparkles className="size-4 text-blue-600" />
          </div>
          <p className="text-xl font-bold text-foreground tabular-nums">${formatInventoryNumber(tco, locale)}</p>
          <p className="text-[11px] text-muted-foreground">{t("inventories.detail.kpi.tco_subtitle")}</p>
        </CardContent>
      </Card>

      <Card className="shadow-none">
        <CardContent className="p-4 space-y-1">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-[11px] font-mono font-medium uppercase tracking-wider">{t("inventories.detail.kpi.next_maintenance")}</span>
            <Wrench className="size-4 text-amber-600" />
          </div>
          <p className="text-xl font-bold text-foreground">
            {attr.next_maintenance_at ? formatInventoryDate(attr.next_maintenance_at, locale) : t("inventories.detail.kpi.not_scheduled")}
          </p>
          <p className="text-[11px] text-muted-foreground">
            {attr.requires_maintenance ? t("inventories.detail.kpi.frequency_days", { days: attr.maintenance_frequency_days || 0 }) : t("inventories.detail.kpi.not_periodic")}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}


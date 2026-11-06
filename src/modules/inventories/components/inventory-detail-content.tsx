"use client";

import { useState } from "react";
import { useInventory } from "../hooks/useInventoriesQueries";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { InventoryMaintenanceTab } from "./inventory-maintenance-tab";
import { InventoryTasksTab } from "./inventory-tasks-tab";
import { InventoryMaintenanceFormSheet } from "./inventory-maintenance-form-sheet";
import { InventoryQrDialog } from "./inventory-qr-dialog";
import { InventoryResponsiblesBadges } from "./inventory-responsibles-badges";
import { InventoryMaintenanceResource, InventoryCondition } from "../types";
import { formatInventoryDate, formatInventoryNumber } from "../utils/format";
import { useTranslation } from "@/context/i18n-context";
import {
  AlertCircle,
  AlertTriangle,
  Building2,
  CheckCircle2,
  Clock,
  Coins,
  DollarSign,
  FileText,
  MapPin,
  Pencil,
  Plus,
  QrCode,
  Sparkles,
  User,
  Wrench,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface InventoryDetailContentProps {
  inventoryId: string | number;
}

const CONDITION_VARIANT: Record<
  InventoryCondition,
  "default" | "secondary" | "outline" | "destructive"
> = {
  new: "default",
  good: "default",
  used: "secondary",
  repaired: "secondary",
  damaged: "destructive",
  out_of_service: "destructive",
};

export function InventoryDetailContent({
  inventoryId,
}: InventoryDetailContentProps) {
  const router = useRouter();
  const { t, locale } = useTranslation();
  const { data: response, isLoading } = useInventory(inventoryId);

  const [formSheetOpen, setFormSheetOpen] = useState(false);
  const [maintenanceToEdit, setMaintenanceToEdit] =
    useState<InventoryMaintenanceResource | null>(null);
  const [qrDialogOpen, setQrDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("maintenances");

  if (isLoading) {
    return (
      <div className="space-y-6 p-6" aria-busy="true">
        <Skeleton className="h-28 w-full rounded-2xl" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Skeleton className="h-24 w-full rounded-xl" />
          <Skeleton className="h-24 w-full rounded-xl" />
          <Skeleton className="h-24 w-full rounded-xl" />
          <Skeleton className="h-24 w-full rounded-xl" />
        </div>
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

  const inventory = response?.data;
  if (!inventory) {
    return (
      <div className="text-center py-16 space-y-3">
        <p className="text-base font-semibold">{t("inventories.not_found")}</p>
        <Button variant="outline" size="sm" asChild>
          <Link href="/inventory">
            {t("inventories.detail.back_to_inventory")}
          </Link>
        </Button>
      </div>
    );
  }

  const attr = inventory.attributes;
  const churchId = attr.church_id || 1;
  const churchName =
    attr.church?.data?.attributes?.name || t("inventories.fields.church");

  const conditionVariant = CONDITION_VARIANT[attr.condition] ?? "secondary";
  const conditionLabel =
    attr.condition in CONDITION_VARIANT
      ? t(`inventories.conditions.${attr.condition}`)
      : attr.condition;

  // Status traffic light
  const maintenanceStatus = attr.maintenance_status || "none";
  const acquisitionValue = Number(attr.acquisition_value || 0);
  const totalExpenses = Number(attr.total_maintenance_expenses || 0);
  const tco = acquisitionValue + totalExpenses;
  const expenseRatio =
    acquisitionValue > 0 ? (totalExpenses / acquisitionValue) * 100 : 0;
  const maintenancesCount = attr.maintenances_count || 0;

  const handleOpenCreateMaintenance = () => {
    setMaintenanceToEdit(null);
    setFormSheetOpen(true);
  };

  const handleOpenEditMaintenance = (m: InventoryMaintenanceResource) => {
    setMaintenanceToEdit(m);
    setFormSheetOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className="rounded-2xl border bg-card p-6 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-muted text-foreground border">
                {attr.code}
              </span>

              <Badge variant={conditionVariant} className="text-xs">
                {conditionLabel}
              </Badge>

              {/* Maintenance Health Status Badge */}
              {maintenanceStatus === "good" && (
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 border border-emerald-200 flex items-center gap-1.5">
                  <CheckCircle2 className="size-3.5" aria-hidden="true" />
                  {t("inventories.detail.health.good")}
                </span>
              )}
              {maintenanceStatus === "due_soon" && (
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400 border border-amber-200 flex items-center gap-1.5">
                  <Clock className="size-3.5" aria-hidden="true" />
                  {t("inventories.detail.health.due_soon")}
                </span>
              )}
              {maintenanceStatus === "overdue" && (
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400 border border-rose-200 flex items-center gap-1.5 animate-pulse">
                  <AlertCircle className="size-3.5" aria-hidden="true" />
                  {t("inventories.detail.health.overdue")}
                </span>
              )}
              {maintenanceStatus === "pending" && (
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400 border border-blue-200 flex items-center gap-1.5">
                  <Clock className="size-3.5" aria-hidden="true" />
                  {t("inventories.detail.health.pending")}
                </span>
              )}
            </div>

            <h2 className="text-2xl font-bold tracking-tight text-foreground">
              {attr.name}
            </h2>

            <div className="flex items-center gap-4 text-xs text-muted-foreground flex-wrap">
              <div className="flex items-center gap-1">
                <Building2
                  className="size-3.5 text-primary"
                  aria-hidden="true"
                />
                <span>{churchName}</span>
              </div>
              <div className="flex items-center gap-1">
                <MapPin className="size-3.5 text-primary" aria-hidden="true" />
                <span>{attr.location}</span>
              </div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <User className="size-3.5 text-primary" aria-hidden="true" />
                <span>{t("inventories.fields.responsible")}:</span>
                <InventoryResponsiblesBadges
                  responsibles={attr.responsibles}
                  maxVisible={4}
                  emptyLabel={t("inventories.detail.unassigned")}
                  moreLabel={(count) =>
                    t("forms.member_multi_select.more_items", { count })
                  }
                />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2 flex-wrap self-start md:self-center">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setQrDialogOpen(true)}
              className="text-xs gap-1.5 h-9"
            >
              <QrCode className="size-3.5" aria-hidden="true" />
              {t("inventories.detail.actions.qr_label")}
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={() => router.push(`/inventory/${inventory.id}/edit`)}
              className="text-xs gap-1.5 h-9"
            >
              <Pencil className="size-3.5" aria-hidden="true" />
              {t("common.edit")}
            </Button>

            <Button
              variant="default"
              size="sm"
              onClick={handleOpenCreateMaintenance}
              className="text-xs gap-1.5 h-9 shadow-sm"
            >
              <Plus className="size-3.5" aria-hidden="true" />
              {t("inventories.maintenances.register_button")}
            </Button>
          </div>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1: Acquisition Value */}
        <Card className="shadow-none">
          <CardContent className="p-4 space-y-1">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-[11px] font-mono font-medium uppercase tracking-wider">
                {t("inventories.detail.kpi.acquisition_value")}
              </span>
              <Coins className="size-4 text-primary/70" aria-hidden="true" />
            </div>
            <p className="text-xl font-bold text-foreground tabular-nums">
              ${formatInventoryNumber(acquisitionValue, locale)}
            </p>
            <p className="text-[11px] text-muted-foreground">
              {attr.acquisition_date
                ? t("inventories.detail.kpi.purchased_on", {
                    date: formatInventoryDate(attr.acquisition_date, locale),
                  })
                : t("inventories.detail.kpi.no_date_recorded")}
            </p>
          </CardContent>
        </Card>

        {/* Metric 2: Total Maintenance Expenses */}
        <Card className="shadow-none">
          <CardContent className="p-4 space-y-1">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-[11px] font-mono font-medium uppercase tracking-wider">
                {t("inventories.detail.kpi.maintenance_expenses")}
              </span>
              <DollarSign
                className="size-4 text-emerald-600"
                aria-hidden="true"
              />
            </div>
            <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
              ${formatInventoryNumber(totalExpenses, locale)}
            </p>
            <p className="text-[11px] text-muted-foreground">
              {maintenancesCount === 1
                ? t("inventories.detail.kpi.interventions_recorded_one", {
                    count: maintenancesCount,
                  })
                : t("inventories.detail.kpi.interventions_recorded_other", {
                    count: maintenancesCount,
                  })}
            </p>
          </CardContent>
        </Card>

        {/* Metric 3: Total Cost of Ownership (TCO) */}
        <Card className="shadow-none">
          <CardContent className="p-4 space-y-1">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-[11px] font-mono font-medium uppercase tracking-wider">
                {t("inventories.detail.kpi.tco")}
              </span>
              <Sparkles className="size-4 text-blue-600" aria-hidden="true" />
            </div>
            <p className="text-xl font-bold text-foreground tabular-nums">
              ${formatInventoryNumber(tco, locale)}
            </p>
            <p className="text-[11px] text-muted-foreground">
              {t("inventories.detail.kpi.tco_subtitle")}
            </p>
          </CardContent>
        </Card>

        {/* Metric 4: Maintenance Cycle */}
        <Card className="shadow-none">
          <CardContent className="p-4 space-y-1">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-[11px] font-mono font-medium uppercase tracking-wider">
                {t("inventories.detail.kpi.next_maintenance")}
              </span>
              <Wrench className="size-4 text-amber-600" aria-hidden="true" />
            </div>
            <p className="text-xl font-bold text-foreground">
              {attr.next_maintenance_at
                ? formatInventoryDate(attr.next_maintenance_at, locale)
                : t("inventories.detail.kpi.not_scheduled")}
            </p>
            <p className="text-[11px] text-muted-foreground">
              {attr.requires_maintenance
                ? t("inventories.detail.kpi.frequency_days", {
                    days: attr.maintenance_frequency_days || 0,
                  })
                : t("inventories.detail.kpi.not_periodic")}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Financial Viability Alert if TCO repair ratio is high */}
      {expenseRatio >= 60 && (
        <Alert
          variant="destructive"
          className="border-amber-500/50 bg-amber-500/10 text-amber-900 dark:text-amber-200"
        >
          <AlertTriangle className="size-4 text-amber-600" aria-hidden="true" />
          <AlertTitle className="text-xs font-semibold">
            {t("inventories.detail.tco_alert.title")}
          </AlertTitle>
          <AlertDescription className="text-xs">
            {t("inventories.detail.tco_alert.description", {
              expenses: `$${formatInventoryNumber(totalExpenses, locale)}`,
              ratio: `${expenseRatio.toFixed(1)}%`,
            })}
          </AlertDescription>
        </Alert>
      )}

      {/* Content Tabs */}
      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="space-y-4"
      >
        <TabsList className="bg-muted/50 p-1">
          <TabsTrigger value="maintenances" className="text-xs gap-1.5">
            <Wrench className="size-3.5" aria-hidden="true" />
            {t("inventories.detail.tabs.maintenances", {
              count: maintenancesCount,
            })}
          </TabsTrigger>
          <TabsTrigger value="tasks" className="text-xs gap-1.5">
            <CheckCircle2 className="size-3.5" aria-hidden="true" />
            {t("inventories.detail.tabs.tasks", {
              count: attr.tasks_count || 0,
            })}
          </TabsTrigger>
          <TabsTrigger value="details" className="text-xs gap-1.5">
            <FileText className="size-3.5" aria-hidden="true" />
            {t("inventories.detail.tabs.specs")}
          </TabsTrigger>
        </TabsList>

        {/* Tab 1: Maintenances */}
        <TabsContent value="maintenances">
          <InventoryMaintenanceTab
            inventoryId={inventory.id}
            onNewMaintenanceClick={handleOpenCreateMaintenance}
            onEditMaintenanceClick={handleOpenEditMaintenance}
          />
        </TabsContent>

        {/* Tab 2: Tasks */}
        <TabsContent value="tasks">
          <InventoryTasksTab
            inventoryId={inventory.id}
            onNewTaskClick={handleOpenCreateMaintenance}
          />
        </TabsContent>

        {/* Tab 3: Technical Specs */}
        <TabsContent value="details">
          <Card className="shadow-none">
            <CardContent className="p-6 space-y-4 text-xs">
              <dl className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <dt className="font-mono text-muted-foreground uppercase text-[10px]">
                    {t("inventories.fields.description")}
                  </dt>
                  <dd className="font-medium text-foreground">
                    {attr.description ||
                      t("inventories.detail.specs.no_description")}
                  </dd>
                </div>
                <div className="space-y-1">
                  <dt className="font-mono text-muted-foreground uppercase text-[10px]">
                    {t("inventories.fields.quantity")}
                  </dt>
                  <dd className="font-medium text-foreground">
                    {attr.quantity === 1
                      ? t("inventories.detail.specs.quantity_one", {
                          count: attr.quantity,
                        })
                      : t("inventories.detail.specs.quantity_other", {
                          count: attr.quantity,
                        })}
                  </dd>
                </div>
                <div className="space-y-1">
                  <dt className="font-mono text-muted-foreground uppercase text-[10px]">
                    {t("inventories.fields.expiration_date")}
                  </dt>
                  <dd className="font-medium text-foreground">
                    {attr.expiration_date
                      ? formatInventoryDate(attr.expiration_date, locale)
                      : t("inventories.detail.specs.not_applicable")}
                  </dd>
                </div>
                <div className="space-y-1">
                  <dt className="font-mono text-muted-foreground uppercase text-[10px]">
                    {t("inventories.detail.specs.last_maintenance")}
                  </dt>
                  <dd className="font-medium text-foreground">
                    {attr.last_maintenance_at
                      ? formatInventoryDate(attr.last_maintenance_at, locale)
                      : t("inventories.detail.specs.no_previous_maintenance")}
                  </dd>
                </div>
              </dl>

              {attr.notes && (
                <>
                  <Separator />
                  <div className="space-y-1">
                    <p className="font-mono text-muted-foreground uppercase text-[10px]">
                      {t("inventories.detail.specs.internal_notes")}
                    </p>
                    <p className="font-medium text-foreground whitespace-pre-wrap">
                      {attr.notes}
                    </p>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Form Sheet */}
      <InventoryMaintenanceFormSheet
        churchId={churchId}
        inventoryId={inventory.id}
        inventoryName={attr.name}
        open={formSheetOpen}
        onOpenChange={setFormSheetOpen}
        maintenanceToEdit={maintenanceToEdit}
      />

      {/* QR Dialog */}
      <InventoryQrDialog
        open={qrDialogOpen}
        onOpenChange={setQrDialogOpen}
        inventory={inventory}
      />
    </div>
  );
}

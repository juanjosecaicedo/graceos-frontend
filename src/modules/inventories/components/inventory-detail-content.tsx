"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Wrench, ListTodo } from "lucide-react";
import { InventoryMaintenanceTab } from "./inventory-maintenance-tab";
import { InventoryTasksTab } from "./inventory-tasks-tab";
import { InventoryMaintenanceFormSheet } from "./inventory-maintenance-form-sheet";
import { InventoryQrDialog } from "./inventory-qr-dialog";
import { InventoryDetailHeader } from "./inventory-detail-header";
import { InventoryDetailKpiCards } from "./inventory-detail-kpi-cards";
import { InventoryDetailStatusAlert } from "./inventory-detail-status-alert";
import { useInventoryDetailState } from "../hooks/useInventoryDetailState";

interface Props {
  inventoryId: string | number;
}

export function InventoryDetailContent({ inventoryId }: Props) {
  const s = useInventoryDetailState(inventoryId);

  if (s.isLoading) {
    return (
      <div className="space-y-6 p-6" aria-busy="true">
        <Skeleton className="h-28 w-full rounded-2xl" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Skeleton className="h-24 w-full rounded-xl" /><Skeleton className="h-24 w-full rounded-xl" />
          <Skeleton className="h-24 w-full rounded-xl" /><Skeleton className="h-24 w-full rounded-xl" />
        </div>
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

  if (!s.inventory || !s.attr) {
    return (
      <div className="text-center py-16 space-y-3">
        <p className="text-base font-semibold">{s.t("inventories.not_found")}</p>
        <Button variant="outline" size="sm" asChild>
          <Link href={`/${s.locale}/inventory`}>{s.t("inventories.detail.back_to_inventory")}</Link>
        </Button>
      </div>
    );
  }

  const churchName = s.attr.church?.data?.attributes?.name || s.t("inventories.fields.church");

  return (
    <div className="space-y-6">
      <InventoryDetailHeader
        inventoryId={inventoryId} attr={s.attr} churchName={churchName}
        onOpenQr={() => s.setQrDialogOpen(true)}
        onOpenCreateMaintenance={s.handleOpenCreateMaintenance}
        locale={s.locale} t={s.t}
      />
      <InventoryDetailKpiCards
        attr={s.attr} acquisitionValue={s.acquisitionValue} totalExpenses={s.totalExpenses}
        tco={s.tco} maintenancesCount={s.maintenancesCount} locale={s.locale} t={s.t}
      />
      <InventoryDetailStatusAlert expenseRatio={s.expenseRatio} totalExpenses={s.totalExpenses} locale={s.locale} t={s.t} />

      <Tabs value={s.activeTab} onValueChange={s.setActiveTab} className="space-y-4">
        <TabsList className="bg-muted/50 p-1">
          <TabsTrigger value="maintenances" className="text-xs gap-1.5">
            <Wrench className="size-3.5" />{s.t("inventories.detail.tabs.maintenances", { count: s.maintenancesCount })}
          </TabsTrigger>
          <TabsTrigger value="tasks" className="text-xs gap-1.5">
            <ListTodo className="size-3.5" />{s.t("inventories.detail.tabs.tasks", { count: s.tasksCount })}
          </TabsTrigger>
        </TabsList>
        <TabsContent value="maintenances" className="space-y-4">
          <InventoryMaintenanceTab
            inventoryId={inventoryId}
            onNewMaintenanceClick={s.handleOpenCreateMaintenance}
            onEditMaintenanceClick={s.handleOpenEditMaintenance}
          />
        </TabsContent>
        <TabsContent value="tasks">
          <InventoryTasksTab inventoryId={inventoryId} onNewTaskClick={s.handleOpenCreateMaintenance} />
        </TabsContent>
      </Tabs>

      <InventoryMaintenanceFormSheet
        churchId={Number(s.attr.church_id || 1)} inventoryId={inventoryId}
        inventoryName={s.attr.name} open={s.formSheetOpen} onOpenChange={s.setFormSheetOpen}
        maintenanceToEdit={s.maintenanceToEdit}
      />
      <InventoryQrDialog open={s.qrDialogOpen} onOpenChange={s.setQrDialogOpen} inventory={s.inventory} />
    </div>
  );
}

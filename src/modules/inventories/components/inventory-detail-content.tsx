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
import { InventoryMaintenanceResource, InventoryCondition } from "../types";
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

const CONDITION_CONFIG: Record<
  InventoryCondition,
  {
    label: string;
    variant: "default" | "secondary" | "outline" | "destructive";
  }
> = {
  new: { label: "Nuevo", variant: "default" },
  good: { label: "Bueno", variant: "default" },
  used: { label: "Usado", variant: "secondary" },
  repaired: { label: "Reparado", variant: "secondary" },
  damaged: { label: "Dañado", variant: "destructive" },
  out_of_service: { label: "Fuera de Servicio", variant: "destructive" },
};

export function InventoryDetailContent({
  inventoryId,
}: InventoryDetailContentProps) {
  const router = useRouter();
  const { data: response, isLoading } = useInventory(inventoryId);

  const [formSheetOpen, setFormSheetOpen] = useState(false);
  const [maintenanceToEdit, setMaintenanceToEdit] =
    useState<InventoryMaintenanceResource | null>(null);
  const [qrDialogOpen, setQrDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("maintenances");

  if (isLoading) {
    return (
      <div className="space-y-6 p-6">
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
        <p className="text-base font-semibold">Artículo no encontrado</p>
        <Button variant="outline" size="sm" asChild>
          <Link href="/inventory">Volver al inventario</Link>
        </Button>
      </div>
    );
  }

  const attr = inventory.attributes;
  const churchId = attr.church_id || 1;
  const churchName = attr.church?.data?.attributes?.name || "Iglesia";
  const responsibleName =
    attr.responsible?.data?.attributes?.full_name || "Sin asignar";

  const conditionInfo = CONDITION_CONFIG[attr.condition] || {
    label: attr.condition,
    variant: "secondary",
  };

  // Status traffic light
  const maintenanceStatus = attr.maintenance_status || "none";
  const acquisitionValue = Number(attr.acquisition_value || 0);
  const totalExpenses = Number(attr.total_maintenance_expenses || 0);
  const tco = acquisitionValue + totalExpenses;
  const expenseRatio =
    acquisitionValue > 0 ? (totalExpenses / acquisitionValue) * 100 : 0;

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

              <Badge variant={conditionInfo.variant} className="text-xs">
                {conditionInfo.label}
              </Badge>

              {/* Maintenance Health Status Badge */}
              {maintenanceStatus === "good" && (
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 border border-emerald-200 flex items-center gap-1.5">
                  <CheckCircle2 className="size-3.5" />
                  Mantenimiento al Día
                </span>
              )}
              {maintenanceStatus === "due_soon" && (
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400 border border-amber-200 flex items-center gap-1.5">
                  <Clock className="size-3.5" />
                  Mantenimiento Próximo
                </span>
              )}
              {maintenanceStatus === "overdue" && (
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400 border border-rose-200 flex items-center gap-1.5 animate-pulse">
                  <AlertCircle className="size-3.5" />
                  Mantenimiento Vencido
                </span>
              )}
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              {attr.name}
            </h1>

            <div className="flex items-center gap-4 text-xs text-muted-foreground flex-wrap">
              <div className="flex items-center gap-1">
                <Building2 className="size-3.5 text-primary" />
                <span>{churchName}</span>
              </div>
              <div className="flex items-center gap-1">
                <MapPin className="size-3.5 text-primary" />
                <span>{attr.location}</span>
              </div>
              <div className="flex items-center gap-1">
                <User className="size-3.5 text-primary" />
                <span>
                  Responsable:{" "}
                  <span className="font-medium text-foreground">
                    {responsibleName}
                  </span>
                </span>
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
              <QrCode className="size-3.5" />
              Etiqueta QR
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={() => router.push(`/inventory/${inventory.id}/edit`)}
              className="text-xs gap-1.5 h-9"
            >
              <Pencil className="size-3.5" />
              Editar
            </Button>

            <Button
              variant="default"
              size="sm"
              onClick={handleOpenCreateMaintenance}
              className="text-xs gap-1.5 h-9 shadow-sm"
            >
              <Plus className="size-3.5" />
              Registrar Mantenimiento
            </Button>
          </div>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1: Valor de Adquisición */}
        <Card className="shadow-none">
          <CardContent className="p-4 space-y-1">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-[11px] font-mono font-medium uppercase tracking-wider">
                Valor Adquisición
              </span>
              <Coins className="size-4 text-primary/70" />
            </div>
            <p className="text-xl font-bold text-foreground">
              ${acquisitionValue.toLocaleString()}
            </p>
            <p className="text-[11px] text-muted-foreground">
              {attr.acquisition_date
                ? `Comprado el ${attr.acquisition_date}`
                : "Sin fecha registrada"}
            </p>
          </CardContent>
        </Card>

        {/* Metric 2: Gasto Total en Mantenimientos */}
        <Card className="shadow-none">
          <CardContent className="p-4 space-y-1">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-[11px] font-mono font-medium uppercase tracking-wider">
                Gasto Mantenimientos
              </span>
              <DollarSign className="size-4 text-emerald-600" />
            </div>
            <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400">
              ${totalExpenses.toLocaleString()}
            </p>
            <p className="text-[11px] text-muted-foreground">
              {attr.maintenances_count || 0} intervenciones registradas
            </p>
          </CardContent>
        </Card>

        {/* Metric 3: Costo Total de Propiedad (TCO) */}
        <Card className="shadow-none">
          <CardContent className="p-4 space-y-1">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-[11px] font-mono font-medium uppercase tracking-wider">
                Costo Total (TCO)
              </span>
              <Sparkles className="size-4 text-blue-600" />
            </div>
            <p className="text-xl font-bold text-foreground">
              ${tco.toLocaleString()}
            </p>
            <p className="text-[11px] text-muted-foreground">
              Adquisición + Mantenimientos
            </p>
          </CardContent>
        </Card>

        {/* Metric 4: Ciclo de Mantenimiento */}
        <Card className="shadow-none">
          <CardContent className="p-4 space-y-1">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-[11px] font-mono font-medium uppercase tracking-wider">
                Próximo Mantenimiento
              </span>
              <Wrench className="size-4 text-amber-600" />
            </div>
            <p className="text-xl font-bold text-foreground">
              {attr.next_maintenance_at || "No programado"}
            </p>
            <p className="text-[11px] text-muted-foreground">
              {attr.requires_maintenance
                ? `Frecuencia: cada ${attr.maintenance_frequency_days || 0} días`
                : "No requiere periódico"}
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
          <AlertTriangle className="size-4 text-amber-600" />
          <AlertTitle className="text-xs font-semibold">
            Alerta de Viabilidad Financiera (TCO)
          </AlertTitle>
          <AlertDescription className="text-xs">
            El gasto acumulado en mantenimientos ($
            {totalExpenses.toLocaleString()}) representa el{" "}
            <strong>{expenseRatio.toFixed(1)}%</strong> del valor de compra del
            equipo. Se recomienda evaluar la sustitución por un activo nuevo en
            lugar de futuras reparaciones correctivas.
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
            <Wrench className="size-3.5" />
            Historial de Mantenimientos ({attr.maintenances_count || 0})
          </TabsTrigger>
          <TabsTrigger value="tasks" className="text-xs gap-1.5">
            <CheckCircle2 className="size-3.5" />
            Tareas Vinculadas ({attr.tasks_count || 0})
          </TabsTrigger>
          <TabsTrigger value="details" className="text-xs gap-1.5">
            <FileText className="size-3.5" />
            Especificaciones Técnicas
          </TabsTrigger>
        </TabsList>

        {/* Tab 1: Mantenimientos */}
        <TabsContent value="maintenances">
          <InventoryMaintenanceTab
            inventoryId={inventory.id}
            onNewMaintenanceClick={handleOpenCreateMaintenance}
            onEditMaintenanceClick={handleOpenEditMaintenance}
          />
        </TabsContent>

        {/* Tab 2: Tareas */}
        <TabsContent value="tasks">
          <InventoryTasksTab
            inventoryId={inventory.id}
            onNewTaskClick={handleOpenCreateMaintenance}
          />
        </TabsContent>

        {/* Tab 3: Detalles Técnicos */}
        <TabsContent value="details">
          <Card className="shadow-none">
            <CardContent className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="font-mono text-muted-foreground uppercase text-[10px]">
                    Descripción
                  </p>
                  <p className="font-medium text-foreground">
                    {attr.description || "Sin descripción"}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="font-mono text-muted-foreground uppercase text-[10px]">
                    Cantidad
                  </p>
                  <p className="font-medium text-foreground">
                    {attr.quantity} unidad(es)
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="font-mono text-muted-foreground uppercase text-[10px]">
                    Fecha de Vencimiento / Garantía
                  </p>
                  <p className="font-medium text-foreground">
                    {attr.expiration_date || "No aplica"}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="font-mono text-muted-foreground uppercase text-[10px]">
                    Último Mantenimiento Realizado
                  </p>
                  <p className="font-medium text-foreground">
                    {attr.last_maintenance_at || "Sin mantenimientos previos"}
                  </p>
                </div>
              </div>

              {attr.notes && (
                <>
                  <Separator />
                  <div className="space-y-1">
                    <p className="font-mono text-muted-foreground uppercase text-[10px]">
                      Notas Internas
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

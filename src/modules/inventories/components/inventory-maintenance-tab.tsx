"use client";

import { useState } from "react";
import { useInventoryMaintenances } from "../hooks/useInventoryMaintenancesQueries";
import { useInventoryMaintenancesMutations } from "../hooks/useInventoryMaintenancesMutations";
import {
  InventoryMaintenanceResource,
  InventoryMaintenanceStatus,
  InventoryMaintenanceType,
  MaintenanceFilters,
} from "../types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { InventoryEvidenceModal } from "./inventory-evidence-modal";
import {
  Calendar,
  Eye,
  FileText,
  ListTodo,
  MoreVertical,
  Pencil,
  Plus,
  Search,
  Trash2,
  User,
  Wrench,
} from "lucide-react";
import Link from "next/link";

interface InventoryMaintenanceTabProps {
  inventoryId: string | number;
  onNewMaintenanceClick: () => void;
  onEditMaintenanceClick: (maintenance: InventoryMaintenanceResource) => void;
}

const TYPE_CONFIG: Record<
  InventoryMaintenanceType,
  {
    label: string;
    variant: "default" | "secondary" | "outline" | "destructive";
  }
> = {
  preventive: { label: "Preventivo", variant: "default" },
  corrective: { label: "Correctivo", variant: "destructive" },
  inspection: { label: "Inspección", variant: "secondary" },
  emergency: { label: "Emergencia", variant: "destructive" },
};

const STATUS_CONFIG: Record<
  InventoryMaintenanceStatus,
  { label: string; color: string }
> = {
  completed: {
    label: "Completado",
    color:
      "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200",
  },
  in_progress: {
    label: "En Progreso",
    color: "text-blue-600 bg-blue-50 dark:bg-blue-950/40 border-blue-200",
  },
  scheduled: {
    label: "Programado",
    color: "text-amber-600 bg-amber-50 dark:bg-amber-950/40 border-amber-200",
  },
  cancelled: {
    label: "Cancelado",
    color: "text-zinc-500 bg-zinc-50 dark:bg-zinc-900 border-zinc-200",
  },
};

export function InventoryMaintenanceTab({
  inventoryId,
  onNewMaintenanceClick,
  onEditMaintenanceClick,
}: InventoryMaintenanceTabProps) {
  const [filters, setFilters] = useState<MaintenanceFilters>({
    search: "",
    type: "all",
    status: "all",
  });

  const [evidenceModalOpen, setEvidenceModalOpen] = useState(false);
  const [activeEvidence, setActiveEvidence] = useState<{
    url: string | null;
    fileName: string | null;
    title: string;
  }>({ url: null, fileName: null, title: "" });

  const { data: response, isLoading } = useInventoryMaintenances(inventoryId, {
    search: filters.search || undefined,
    type: filters.type !== "all" ? filters.type : undefined,
    status: filters.status !== "all" ? filters.status : undefined,
  });

  const { deleteMaintenance } = useInventoryMaintenancesMutations(inventoryId);

  const maintenances = response?.data || [];

  const handleOpenEvidence = (maintenance: InventoryMaintenanceResource) => {
    const attr = maintenance.attributes;
    setActiveEvidence({
      url: attr.evidence_url,
      fileName: attr.evidence_file_name,
      title: attr.title,
    });
    setEvidenceModalOpen(true);
  };

  const handleDelete = (maintenanceId: string | number) => {
    if (
      confirm(
        "¿Estás seguro de que deseas eliminar este registro de mantenimiento?",
      )
    ) {
      deleteMaintenance.mutate(maintenanceId);
    }
  };

  return (
    <div className="space-y-4 pt-2">
      {/* Top Filter and Actions Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex flex-1 items-center gap-2 flex-wrap">
          <div className="relative flex-1 min-w-[180px] max-w-sm">
            <Search className="size-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={filters.search || ""}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, search: e.target.value }))
              }
              placeholder="Buscar mantenimiento o técnico..."
              className="h-8 pl-8 text-xs"
            />
          </div>

          <Select
            value={filters.type || "all"}
            onValueChange={(val) =>
              setFilters((prev) => ({ ...prev, type: val as never }))
            }
          >
            <SelectTrigger className="h-8 w-32 text-xs">
              <SelectValue placeholder="Tipo" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los tipos</SelectItem>
              <SelectItem value="preventive">Preventivo</SelectItem>
              <SelectItem value="corrective">Correctivo</SelectItem>
              <SelectItem value="inspection">Inspección</SelectItem>
              <SelectItem value="emergency">Emergencia</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={filters.status || "all"}
            onValueChange={(val) =>
              setFilters((prev) => ({ ...prev, status: val as never }))
            }
          >
            <SelectTrigger className="h-8 w-32 text-xs">
              <SelectValue placeholder="Estado" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los estados</SelectItem>
              <SelectItem value="completed">Completado</SelectItem>
              <SelectItem value="in_progress">En Progreso</SelectItem>
              <SelectItem value="scheduled">Programado</SelectItem>
              <SelectItem value="cancelled">Cancelado</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Button
          variant="default"
          size="sm"
          onClick={onNewMaintenanceClick}
          className="h-8 gap-1.5 text-xs shrink-0"
        >
          <Plus className="size-3.5" />
          Registrar Mantenimiento
        </Button>
      </div>

      {/* Main List */}
      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-24 w-full rounded-xl" />
          <Skeleton className="h-24 w-full rounded-xl" />
          <Skeleton className="h-24 w-full rounded-xl" />
        </div>
      ) : maintenances.length === 0 ? (
        <div className="text-center py-12 px-4 border border-dashed rounded-xl bg-muted/10 space-y-3">
          <div className="size-10 rounded-full bg-primary/10 text-primary mx-auto flex items-center justify-center">
            <Wrench className="size-5" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-semibold">
              No se encontraron registros de mantenimiento
            </p>
            <p className="text-xs text-muted-foreground max-w-sm mx-auto">
              Comienza registrando la primera intervención o servicio periódico
              para este activo.
            </p>
          </div>
          <Button
            variant="default"
            size="sm"
            onClick={onNewMaintenanceClick}
            className="text-xs gap-1.5 mt-2"
          >
            <Plus className="size-3.5" />
            Registrar Mantenimiento
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {maintenances.map((m) => {
            const attr = m.attributes;
            const typeInfo = TYPE_CONFIG[attr.type] || {
              label: attr.type_label || attr.type,
              variant: "outline",
            };
            const statusInfo = STATUS_CONFIG[attr.status] || {
              label: attr.status_label || attr.status,
              color: "text-zinc-600 bg-zinc-100",
            };

            return (
              <div
                key={m.id}
                className="rounded-xl border bg-card p-4 transition-all hover:shadow-sm space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${statusInfo.color}`}
                      >
                        {statusInfo.label}
                      </span>

                      <Badge
                        variant={typeInfo.variant}
                        className="text-[10px] px-2 py-0"
                      >
                        {typeInfo.label}
                      </Badge>

                      <span className="text-[11px] text-muted-foreground flex items-center gap-1 font-medium">
                        <Calendar className="size-3" />
                        {attr.performed_at}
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
                          Costo
                        </span>
                        <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                          ${Number(attr.expense_amount || 0).toLocaleString()}
                        </span>
                      </div>
                    )}

                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="size-8">
                          <MoreVertical className="size-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="text-xs">
                        <DropdownMenuItem
                          onClick={() => onEditMaintenanceClick(m)}
                          className="gap-2"
                        >
                          <Pencil className="size-3.5" />
                          Editar
                        </DropdownMenuItem>
                        {attr.evidence_url && (
                          <DropdownMenuItem
                            onClick={() => handleOpenEvidence(m)}
                            className="gap-2"
                          >
                            <Eye className="size-3.5" />
                            Ver Comprobante
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuItem
                          onClick={() => handleDelete(m.id)}
                          className="gap-2 text-destructive focus:text-destructive"
                        >
                          <Trash2 className="size-3.5" />
                          Eliminar
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>

                {attr.notes && (
                  <p className="text-xs text-muted-foreground bg-muted/30 rounded-lg p-2.5">
                    {attr.notes}
                  </p>
                )}

                <div className="flex items-center justify-between text-xs pt-1 border-t flex-wrap gap-2">
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <User className="size-3.5 text-primary" />
                    <span>Técnico:</span>
                    <span className="font-medium text-foreground">
                      {attr.performed_by_name}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {attr.evidence_url && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleOpenEvidence(m)}
                        className="h-7 text-[11px] gap-1 text-primary border-primary/20 hover:bg-primary/5"
                      >
                        <FileText className="size-3" />
                        Comprobante adjunto
                      </Button>
                    )}

                    {attr.task_id && (
                      <Button
                        variant="ghost"
                        size="sm"
                        asChild
                        className="h-7 text-[11px] gap-1 text-muted-foreground"
                      >
                        <Link href="/tasks">
                          <ListTodo className="size-3 text-blue-500" />
                          Ver tarea asociada
                        </Link>
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Evidence Viewer Modal */}
      <InventoryEvidenceModal
        open={evidenceModalOpen}
        onOpenChange={setEvidenceModalOpen}
        evidenceUrl={activeEvidence.url}
        fileName={activeEvidence.fileName}
        title={activeEvidence.title}
      />
    </div>
  );
}

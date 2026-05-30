"use client";

import { useState } from "react";
import {
  useEventCollectionPayments,
  useDeleteEventCollectionPayment,
} from "../hooks/useEventCollectionPayments";
import { EventCollectionPaymentResource } from "../types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Pencil, Trash2, Wallet, User } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { toast } from "sonner";
import { EventCollectionPaymentForm } from "./EventCollectionPaymentForm";

const STATUS_LABELS: Record<string, string> = {
  completed: "Completado",
  pending: "Pendiente",
};

const METHOD_LABELS: Record<string, string> = {
  cash: "Efectivo",
  transfer: "Transferencia",
  card: "Tarjeta",
};

interface EventCollectionPaymentsTableProps {
  event_collection_id: number;
}

export function EventCollectionPaymentsTable({
  event_collection_id,
}: EventCollectionPaymentsTableProps) {
  const { data, isLoading } = useEventCollectionPayments({ event_collection_id });
  const deleteMutation = useDeleteEventCollectionPayment();

  const [editTarget, setEditTarget] = useState<EventCollectionPaymentResource | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<EventCollectionPaymentResource | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      toast.success("Pago eliminado correctamente");
    } catch {
      toast.error("Error al eliminar el pago");
    } finally {
      setDeleteTarget(null);
    }
  };

  const getDisplayName = (payment: EventCollectionPaymentResource) => {
    const attrs = payment.attributes;
    if (attrs.member?.data) {
      return `${attrs.member.data.first_name} ${attrs.member.data.last_name}`;
    }
    return attrs.person_name || "—";
  };

  const payments = data?.data ?? [];

  const totalAmount = payments.reduce(
    (sum, p) => sum + parseFloat(p.attributes.amount),
    0
  );

  return (
    <>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold">Historial de pagos</h3>
          <p className="text-sm text-muted-foreground">
            Registra y gestiona los aportes recibidos
          </p>
        </div>
        <Button size="sm" onClick={() => setCreateOpen(true)}>
          <Plus data-icon="inline-start" />
          Registrar pago
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </div>
      ) : payments.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-48 rounded-lg border border-dashed gap-3">
          <Wallet className="size-10 text-muted-foreground" />
          <div className="text-center">
            <p className="text-sm font-medium">Sin pagos registrados</p>
            <p className="text-xs text-muted-foreground">
              Registra el primer pago para este recaudo
            </p>
          </div>
          <Button size="sm" variant="outline" onClick={() => setCreateOpen(true)}>
            <Plus data-icon="inline-start" />
            Registrar pago
          </Button>
        </div>
      ) : (
        <>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Persona</TableHead>
                  <TableHead className="text-right">Monto</TableHead>
                  <TableHead>Método</TableHead>
                  <TableHead>Fecha</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead>Notas</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payments.map((payment: EventCollectionPaymentResource) => {
                  const attrs = payment.attributes;
                  return (
                    <TableRow key={payment.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {attrs.member?.data ? (
                            <User className="size-3.5 text-muted-foreground shrink-0" />
                          ) : null}
                          <span className="font-medium text-sm">
                            {getDisplayName(payment)}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right font-semibold">
                        {formatPrice(parseFloat(attrs.amount))}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {METHOD_LABELS[attrs.payment_method] ?? attrs.payment_method}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {attrs.payment_date}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={attrs.status === "completed" ? "default" : "secondary"}
                        >
                          {STATUS_LABELS[attrs.status] ?? attrs.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground max-w-[160px] truncate">
                        {attrs.notes ?? "—"}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setEditTarget(payment)}
                          >
                            <Pencil className="size-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-destructive hover:text-destructive"
                            onClick={() => setDeleteTarget(payment)}
                          >
                            <Trash2 className="size-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>

          {/* Total summary */}
          <div className="flex justify-end mt-3">
            <p className="text-sm text-muted-foreground">
              Total recaudado:{" "}
              <span className="font-semibold text-foreground">
                {formatPrice(totalAmount)}
              </span>
              {" "}({payments.length} pago{payments.length !== 1 ? "s" : ""})
            </p>
          </div>
        </>
      )}

      {/* Create dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Registrar pago</DialogTitle>
            <DialogDescription>
              Ingresa los datos del pago recibido para este recaudo.
            </DialogDescription>
          </DialogHeader>
          <div className="mt-2">
            <EventCollectionPaymentForm
              event_collection_id={event_collection_id}
              onSuccess={() => setCreateOpen(false)}
            />
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit dialog */}
      <Dialog open={!!editTarget} onOpenChange={(open) => !open && setEditTarget(null)}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Editar pago</DialogTitle>
            <DialogDescription>
              Actualiza los datos del pago.
            </DialogDescription>
          </DialogHeader>
          <div className="mt-2">
            {editTarget && (
              <EventCollectionPaymentForm
                event_collection_id={event_collection_id}
                initialData={editTarget}
                onSuccess={() => setEditTarget(null)}
              />
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar pago?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer. El pago de{" "}
              <strong>{deleteTarget ? formatPrice(parseFloat(deleteTarget.attributes.amount)) : ""}</strong>{" "}
              de <strong>{deleteTarget ? getDisplayName(deleteTarget) : ""}</strong> será
              eliminado permanentemente.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

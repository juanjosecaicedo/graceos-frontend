'use client'

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from "@/components/ui/dialog";
import { Plus } from "lucide-react";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { UseFormReturn } from "react-hook-form";
import { EventFormData } from "@/modules/events/validations";
import ChurchField from "@/components/forms/ChurchField";

interface EventFormDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  form: UseFormReturn<EventFormData>;
  onSubmit: (data: EventFormData) => Promise<void>;
  selectedEvent: any | null;
  onReset: () => void;
  canCreate: boolean;
}

export function EventFormDialog({
  isOpen,
  onOpenChange,
  form,
  onSubmit,
  selectedEvent,
  onReset,
  canCreate
}: EventFormDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        {canCreate && (
          <Button onClick={onReset}>
            <Plus className="mr-2 h-4 w-4" />
            Nuevo Evento
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>{selectedEvent ? "Editar Evento" : "Crear Nuevo Evento"}</DialogTitle>
          <DialogDescription>
            {selectedEvent
              ? "Actualiza los detalles del evento seleccionado."
              : "Ingresa los detalles del nuevo evento."}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Título del evento*</FormLabel>
                      <FormControl>
                        <Input placeholder="Nombre del evento" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Descripción</Label>
                <Textarea
                  id="description"
                  placeholder="Descripción del evento..."
                  rows={3}
                  {...form.register("description")}
                />
                {form.formState.errors.description && (
                  <p className="text-sm text-red-500">{form.formState.errors.description.message}</p>
                )}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="date">Fecha y hora de inicio*</Label>
                  <Input
                    id="start"
                    type="datetime-local"
                    {...form.register("start")}
                    className={form.formState.errors.start ? "border-red-500" : ""}
                  />
                  {form.formState.errors.start && (
                    <p className="text-sm text-red-500">{form.formState.errors.start.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="time">Fecha y Hora de finalización*</Label>
                  <Input
                    id="end"
                    type="datetime-local"
                    {...form.register("end")}
                    className={form.formState.errors.end ? "border-red-500" : ""}
                  />
                  {form.formState.errors.end && (
                    <p className="text-sm text-red-500">{form.formState.errors.end.message}</p>
                  )}
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="location">Ubicación</Label>
                <Input
                  id="location"
                  placeholder="Lugar del evento"
                  {...form.register("location")}
                  className={form.formState.errors.location ? "border-red-500" : ""}
                />
                {form.formState.errors.location && (
                  <p className="text-sm text-red-500">{form.formState.errors.location.message}</p>
                )}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="type">Tipo de evento</Label>
                  <Select value={form.watch("category")}
                    onValueChange={(value) => form.setValue("category", value as any)}>
                    <SelectTrigger className={form.formState.errors.category ? "border-red-500" : ""}>
                      <SelectValue placeholder="Seleccionar tipo" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="culto">Culto</SelectItem>
                      <SelectItem value="conferencia">Conferencia</SelectItem>
                      <SelectItem value="retiro">Retiro</SelectItem>
                      <SelectItem value="reunión">Reunión</SelectItem>
                      <SelectItem value="evento_especial">Evento Especial</SelectItem>
                    </SelectContent>
                  </Select>
                  {form.formState.errors.category && (
                    <p className="text-sm text-red-500">{form.formState.errors.category.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="type">Estado</Label>
                  <Select value={form.watch("status")}
                    onValueChange={(value) => form.setValue("status", value as any)}>
                    <SelectTrigger className={form.formState.errors.status ? "border-red-500" : ""}>
                      <SelectValue placeholder="Seleccionar estado" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="programado">Programado</SelectItem>
                      <SelectItem value="completado">Completado</SelectItem>
                      <SelectItem value="cancelado">Cancelado</SelectItem>
                    </SelectContent>
                  </Select>
                  {form.formState.errors.status && (
                    <p className="text-sm text-red-500">{form.formState.errors.status.message}</p>
                  )}
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="expectedAttendees">Asistentes esperados</Label>
                <Input
                  id="expectedAttendees"
                  type="number"
                  placeholder="Número estimado de asistentes"
                  onChange={(e) => {
                    var value = e.target.value
                    if (!value) true
                    form.setValue("expectedAttendees", parseInt(value))
                  }}
                />
                {form.formState.errors.expectedAttendees && (
                  <p className="text-sm text-red-500">{form.formState.errors.expectedAttendees.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <ChurchField form={form} name="churchId" label="iglesia" placeholder="Seleccione la iglesia" />
              </div>
            </div>
            <DialogFooter>
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? "Guardando..." : selectedEvent ? "Actualizar Evento" : "Crear Evento"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

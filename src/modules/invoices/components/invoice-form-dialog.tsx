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
import { UseFormReturn } from "react-hook-form";
import { Invoice } from "@/modules/invoices/types/invoices";
import DateField from "@/components/forms/DateField";
import ChurchField from "@/components/forms/ChurchField";
import PriceField from "@/components/forms/PriceField";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CommercialUserCombobox } from "@/modules/commercial-users/components/commercial-user-combobox";

export interface InvoiceFormData {
  churchId?: number;
  issueDate: Date;
  dueDate?: Date;
  totalAmount: number;
  customerName?: string;
  customerIdentification?: string;
  customerEmail?: string;
  notes?: string;
  prefix?: string;
  commercialUserId?: number;
}

interface InvoiceFormDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  form: UseFormReturn<InvoiceFormData>;
  onSubmit: (data: InvoiceFormData) => Promise<void>;
  selectedInvoice: Invoice | null;
  onReset: () => void;
}

export function InvoiceFormDialog({
  isOpen,
  onOpenChange,
  form,
  onSubmit,
  selectedInvoice,
  onReset
}: InvoiceFormDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button onClick={onReset}>
          <Plus className="mr-2 h-4 w-4" />
          Nueva Factura
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{selectedInvoice ? "Editar Factura" : "Crear Nueva Factura"}</DialogTitle>
          <DialogDescription>
            {selectedInvoice
              ? "Actualiza los datos de la factura."
              : "Ingresa los datos de la nueva factura."}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <div className="space-y-4">
              <div className="mt-2">
                <ChurchField form={form} name="churchId" label="Iglesia" placeholder={"Seleccionar Iglesia"} />
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <FormField
                  control={form.control}
                  name="prefix"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Prefijo (Opcional)</FormLabel>
                      <FormControl>
                        <Input placeholder="FACT" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <DateField form={form} name="issueDate" label="Fecha de Emisión" placeholder="Seleccione una fecha" />
              </div>

              <DateField form={form} name="dueDate" label="Fecha de Vencimiento (Opcional)" placeholder="Seleccione una fecha" />

              <div className="border-t pt-4">
                <h4 className="text-sm font-medium mb-3">Información del Cliente</h4>

                <div className="mb-4">
                  <FormField
                    control={form.control}
                    name="commercialUserId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Usuario Comercial (Opcional)</FormLabel>
                        <FormControl>
                          <CommercialUserCombobox
                            value={field.value}
                            onSelect={(user: any) => {
                              field.onChange(user?.id);
                              form.setValue("customerName", user?.name || "");
                              form.setValue("customerIdentification", user?.document || "");
                              form.setValue("customerEmail", user?.email || "");
                            }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="space-y-3">
                  <FormField
                    control={form.control}
                    name="customerName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nombre del Cliente</FormLabel>
                        <FormControl>
                          <Input placeholder="Nombre completo o razón social" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <FormField
                      control={form.control}
                      name="customerIdentification"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Identificación</FormLabel>
                          <FormControl>
                            <Input placeholder="NIT, CC, etc." {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="customerEmail"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email</FormLabel>
                          <FormControl>
                            <Input type="email" placeholder="cliente@ejemplo.com" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              </div>

              <div className="border-t pt-4">
                <PriceField
                  form={form}
                  name="totalAmount"
                  label="Monto Total"
                  placeholder="0.00"
                />
              </div>

              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Notas (Opcional)</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Notas adicionales para la factura..."
                        rows={3}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <DialogFooter className="mt-5">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancelar
              </Button>
              <Button type="submit" className="ml-2" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting
                  ? "Guardando..."
                  : selectedInvoice
                    ? "Actualizar Factura"
                    : "Crear Factura"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

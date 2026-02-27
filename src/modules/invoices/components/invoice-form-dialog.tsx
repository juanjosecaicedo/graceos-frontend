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
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { UseFormReturn } from "react-hook-form";
import { Invoice } from "@/modules/invoices/types/invoices";
import DateField from "@/components/forms/DateField";
import ChurchField from "@/components/forms/ChurchField";
import PriceField from "@/components/forms/PriceField";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CommercialUserCombobox } from "@/modules/commercial-users/components/commercial-user-combobox";
import { ExpenseCombobox } from "@/modules/expenses/components/expense-combobox";
import { IncomeCombobox } from "@/modules/incomes/components/income-combobox";

export interface InvoiceFormData {
  invoiceType: "sale" | "purchase";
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
  sendImmediately?: boolean;
  items?: {
    description: string;
    quantity: number;
    unitPrice: number;
    sku?: string;
    taxRate?: number;
    discountRate?: number;
    measuringUnit?: string;
    sourceType?: string;
    sourceId?: number;
  }[];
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
  const items = form.watch("items") || [];
  const invoiceType = form.watch("invoiceType");
  const selectedChurchId = form.watch("churchId");

  const handleAddExpense = (expense: any) => {
    if (!expense) return;

    const currentItems = form.getValues("items") || [];

    // Check for duplicates
    const isDuplicate = currentItems.some(
      (item) => item.sourceType === 'expense' && item.sourceId === expense.id
    );
    if (isDuplicate) return;

    const newItem = {
      description: expense.name,
      quantity: 1,
      unitPrice: parseFloat(expense.amount),
      measuringUnit: "UND",
      sourceType: 'expense' as const,
      sourceId: expense.id,
    };

    const newItems = [...currentItems, newItem];
    form.setValue("items", newItems);

    // Calculate new total
    const newTotal = newItems.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
    form.setValue("totalAmount", newTotal);

    // Update notes if empty
    const currentNotes = form.getValues("notes");
    if (!currentNotes) {
      form.setValue("notes", `Factura generada desde gastos`);
    }
  };

  const handleAddIncome = (income: any) => {
    if (!income) return;

    const currentItems = form.getValues("items") || [];

    // Check for duplicates
    const isDuplicate = currentItems.some(
      (item) => item.sourceType === 'income' && item.sourceId === income.id
    );
    if (isDuplicate) return;

    const newItem = {
      description: income.name,
      quantity: 1,
      unitPrice: parseFloat(income.amount),
      measuringUnit: "UND",
      sourceType: 'income' as const,
      sourceId: income.id,
    };

    const newItems = [...currentItems, newItem];
    form.setValue("items", newItems);

    // Calculate new total
    const newTotal = newItems.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
    form.setValue("totalAmount", newTotal);

    // Update notes if empty
    const currentNotes = form.getValues("notes");
    if (!currentNotes) {
      form.setValue("notes", `Factura generada desde ingresos`);
    }
  };

  const handleRemoveItem = (index: number) => {
    const currentItems = form.getValues("items") || [];
    const newItems = currentItems.filter((_, i) => i !== index);
    form.setValue("items", newItems);

    // Calculate new total
    const newTotal = newItems.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
    form.setValue("totalAmount", newTotal);
  };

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
              <FormField
                control={form.control}
                name="invoiceType"
                render={({ field }) => (
                  <FormItem className="mt-2">
                    <FormLabel>Tipo de Factura</FormLabel>
                    <Select onValueChange={(value) => {
                      field.onChange(value);
                      // Clear items when switching invoice type
                      form.setValue("items", []);
                      form.setValue("totalAmount", 0);
                    }} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Seleccionar tipo de factura" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="sale">Factura de Ventas</SelectItem>
                        <SelectItem value="purchase">Factura de Compras</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="mt-2">
                <ChurchField form={form} name="churchId" label="Iglesia" placeholder={"Seleccionar Iglesia"} />
              </div>

              <div className="border-t pt-4">
                <h4 className="text-sm font-medium mb-3">
                  {invoiceType === 'sale' ? 'Agregar desde Ingresos' : 'Agregar desde Gastos'} (Opcional)
                </h4>
                <div className="space-y-3">
                  <div className="space-y-2">
                    <Label>
                      {invoiceType === 'sale' ? 'Agregar Ingreso como Item' : 'Agregar Gasto como Item'}
                    </Label>
                    <div className="flex flex-col gap-2">
                      {invoiceType === 'sale' ? (
                        <IncomeCombobox
                          value={undefined}
                          onSelect={handleAddIncome}
                          uninvoiced
                          churchId={selectedChurchId}
                        />
                      ) : (
                        <ExpenseCombobox
                          value={undefined}
                          onSelect={handleAddExpense}
                          uninvoiced
                          churchId={selectedChurchId}
                        />
                      )}
                      <p className="text-[0.8rem] text-muted-foreground">
                        {invoiceType === 'sale'
                          ? 'Selecciona un ingreso para agregarlo como item a la factura.'
                          : 'Selecciona un gasto para agregarlo como item a la factura.'}
                      </p>
                    </div>
                  </div>

                  {items.length > 0 && (
                    <div className="border rounded-md p-2 space-y-2">
                      <h5 className="text-xs font-semibold text-muted-foreground">Items Seleccionados</h5>
                      {items.map((item, index) => (
                        <div key={index} className="flex justify-between items-center text-sm bg-muted/50 p-2 rounded">
                          <span>{item.description}</span>
                          <div className="flex items-center gap-2">
                            <span>${item.unitPrice.toLocaleString()}</span>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="h-6 w-6 p-0 text-destructive"
                              onClick={() => handleRemoveItem(index)}
                            >
                              <span className="sr-only">Eliminar</span>
                              <Plus className="h-4 w-4 rotate-45" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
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

              <div className="border-t pt-4">
                <FormField
                  control={form.control}
                  name="sendImmediately"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                      <FormControl>
                        <input
                          type="checkbox"
                          checked={field.value}
                          onChange={field.onChange}
                          className="h-4 w-4 rounded border-gray-300"
                        />
                      </FormControl>
                      <div className="space-y-1 leading-none">
                        <FormLabel>
                          Enviar a Dataico inmediatamente
                        </FormLabel>
                        <FormDescription>
                          La factura se enviará automáticamente a Dataico después de crearla
                        </FormDescription>
                      </div>
                    </FormItem>
                  )}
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

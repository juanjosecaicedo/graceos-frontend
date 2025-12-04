'use client'

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Invoice } from "../types/invoices"
import { InvoiceItems } from "../db-schema/invoiceItems"
import {
  useInvoiceItems,
  useCreateInvoiceItem,
  useUpdateInvoiceItem,
  useDeleteInvoiceItem,
} from "../hooks/useInvoiceItems"
import { invoiceItemSchema, InvoiceItemFormData } from "../validations/invoiceItemValidation"
import { Trash2, Edit, Plus, X } from "lucide-react"
import { clearPrice, formatPrice } from "@/lib/utils"

interface InvoiceItemsDialogProps {
  invoice: Invoice | null
  isOpen: boolean
  onOpenChange: (open: boolean) => void
}

export function InvoiceItemsDialog({
  invoice,
  isOpen,
  onOpenChange,
}: InvoiceItemsDialogProps) {
  const [editingItem, setEditingItem] = useState<InvoiceItems | null>(null)
  const [showForm, setShowForm] = useState(false)

  const { data: itemsData, isLoading } = useInvoiceItems(invoice?.id || 0)
  const createItem = useCreateInvoiceItem(invoice?.id || 0)
  const updateItem = useUpdateInvoiceItem(invoice?.id || 0)
  const deleteItem = useDeleteInvoiceItem(invoice?.id || 0)

  const form = useForm<InvoiceItemFormData>({
    resolver: zodResolver(invoiceItemSchema),
    defaultValues: {
      description: "",
      quantity: 1,
      unitPrice: 0,
      taxRate: 0,
      discountRate: 0,
      measuringUnit: "UND",
    },
  })

  const items = itemsData?.data || []

  const handleSubmit = async (data: InvoiceItemFormData) => {
    if (editingItem) {
      await updateItem.mutateAsync({
        itemId: editingItem.id,
        data,
      })
    } else {
      await createItem.mutateAsync(data)
    }

    form.reset()
    setEditingItem(null)
    setShowForm(false)
  }

  const handleEdit = (item: InvoiceItems) => {
    setEditingItem(item)
    setShowForm(true)
    form.reset({
      description: item.description,
      quantity: Number(item.quantity),
      unitPrice: clearPrice(item.unitPrice),
      sku: item.sku || undefined,
      taxRate: item.taxRate ? Number(item.taxRate) : 0,
      taxCategory: item.taxCategory || undefined,
      discountRate: item.discountRate ? Number(item.discountRate) : 0,
      measuringUnit: item.measuringUnit || "UND",
    })
  }

  const handleDelete = async (itemId: number) => {
    if (confirm("¿Estás seguro de eliminar este item?")) {
      await deleteItem.mutateAsync(itemId)
    }
  }

  const handleCancel = () => {
    form.reset()
    setEditingItem(null)
    setShowForm(false)
  }

  const handleAddNew = () => {
    setEditingItem(null)
    setShowForm(true)
    form.reset({
      description: "",
      quantity: 1,
      unitPrice: 0,
      taxRate: 0,
      discountRate: 0,
      measuringUnit: "UND",
    })
  }

  if (!invoice) return null

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Gestionar Items de Factura</DialogTitle>
          <DialogDescription>
            Factura #{invoice.invoiceNumber} - {invoice.customerName || "Sin cliente"}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Items List */}
          <div className="border rounded-lg">
            <div className="bg-muted p-3">
              <div className="flex justify-between items-center">
                <h3 className="font-semibold">Items ({items.length})</h3>
                {!showForm && (
                  <Button
                    size="sm"
                    onClick={handleAddNew}
                    disabled={isLoading}
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    Agregar Item
                  </Button>
                )}
              </div>
            </div>

            {isLoading ? (
              <div className="p-8 text-center text-muted-foreground">
                Cargando items...
              </div>
            ) : items.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">
                No hay items. Agrega el primer item para esta factura.
              </div>
            ) : (
              <div className="divide-y">
                {items.map((item) => (
                  <div key={item.id} className="p-4 hover:bg-muted/50">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="font-medium">{item.description}</div>
                        {item.sku && (
                          <div className="text-sm text-muted-foreground">SKU: {item.sku}</div>
                        )}
                        <div className="text-sm text-muted-foreground mt-1">
                          {item.quantity} x ${formatPrice(item.unitPrice)} = ${formatPrice(item.total)}
                        </div>
                        {item.taxRate && Number(item.taxRate) > 0 && (
                          <div className="text-xs text-muted-foreground">
                            IVA {item.taxRate}%: ${formatPrice(item.taxAmount || "0")}
                          </div>
                        )}
                        {item.discountRate && Number(item.discountRate) > 0 && (
                          <div className="text-xs text-muted-foreground">
                            Descuento {item.discountRate}%: -${formatPrice(item.discountAmount || "0")}
                          </div>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEdit(item)}
                          disabled={showForm}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(item.id)}
                          disabled={items.length <= 1 || showForm}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Item Form */}
          {showForm && (
            <div className="border rounded-lg p-4 bg-muted/30">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-semibold">
                  {editingItem ? "Editar Item" : "Nuevo Item"}
                </h3>
                <Button variant="ghost" size="sm" onClick={handleCancel}>
                  <X className="h-4 w-4" />
                </Button>
              </div>

              <Form {...form}>
                <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem className="col-span-2">
                          <FormLabel>Descripción *</FormLabel>
                          <FormControl>
                            <Input placeholder="Descripción del producto/servicio" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="sku"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>SKU</FormLabel>
                          <FormControl>
                            <Input placeholder="Código del producto" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="measuringUnit"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Unidad de Medida</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Seleccionar" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="UND">Unidad (UND)</SelectItem>
                              <SelectItem value="KG">Kilogramo (KG)</SelectItem>
                              <SelectItem value="LB">Libra (LB)</SelectItem>
                              <SelectItem value="M">Metro (M)</SelectItem>
                              <SelectItem value="L">Litro (L)</SelectItem>
                              <SelectItem value="HR">Hora (HR)</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="quantity"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Cantidad *</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              step="0.01"
                              {...field}
                              onChange={(e) => field.onChange(parseFloat(e.target.value))}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="unitPrice"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Precio Unitario *</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              step="0.01"
                              {...field}
                              onChange={(e) => field.onChange(parseFloat(e.target.value))}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="discountRate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Descuento (%)</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              step="0.01"
                              max="100"
                              {...field}
                              onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="taxRate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>IVA (%)</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              step="0.01"
                              max="100"
                              {...field}
                              onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="flex justify-end gap-2 pt-4 border-t">
                    <Button type="button" variant="outline" onClick={handleCancel}>
                      Cancelar
                    </Button>
                    <Button
                      type="submit"
                      disabled={form.formState.isSubmitting || createItem.isPending || updateItem.isPending}
                    >
                      {form.formState.isSubmitting || createItem.isPending || updateItem.isPending
                        ? "Guardando..."
                        : editingItem
                          ? "Actualizar"
                          : "Agregar"}
                    </Button>
                  </div>
                </form>
              </Form>
            </div>
          )}

          {/* Totals */}
          <div className="border rounded-lg p-4 bg-muted/30">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Subtotal:</span>
                <span className="font-medium">${formatPrice(invoice.subtotalAmount || invoice.totalAmount)}</span>
              </div>
              {invoice.taxAmount && Number(invoice.taxAmount) > 0 && (
                <div className="flex justify-between text-sm">
                  <span>IVA:</span>
                  <span className="font-medium">${formatPrice(invoice.taxAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-lg font-bold border-t pt-2">
                <span>Total:</span>
                <span>${formatPrice(invoice.totalAmount)}</span>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

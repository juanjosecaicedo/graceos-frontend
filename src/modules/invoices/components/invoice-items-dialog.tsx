"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { useTranslation } from "@/context/i18n-context"
import { clearPrice } from "@/lib/utils"
import type { InvoiceResource, InvoiceItemResource } from "../types/invoices"
import { useInvoiceItems, useCreateInvoiceItem, useUpdateInvoiceItem, useDeleteInvoiceItem } from "../hooks/useInvoiceItems"
import { InvoiceItemForm, InvoiceItemFormValues } from "./invoice-item-form"
import { InvoiceItemsTable } from "./invoice-items-table"

interface InvoiceItemsDialogProps {
  invoice: InvoiceResource | null
  isOpen: boolean
  onOpenChange: (open: boolean) => void
}

export function InvoiceItemsDialog({ invoice, isOpen, onOpenChange }: InvoiceItemsDialogProps) {
  const { t } = useTranslation()
  const [editingItem, setEditingItem] = useState<InvoiceItemResource | null>(null)
  const [showForm, setShowForm] = useState(false)
  const invoiceId = invoice ? Number(invoice.id) : 0
  const { data: itemsData, isLoading } = useInvoiceItems(invoiceId)
  const createItem = useCreateInvoiceItem(invoiceId)
  const updateItem = useUpdateInvoiceItem(invoiceId)
  const deleteItem = useDeleteInvoiceItem(invoiceId)

  const form = useForm<InvoiceItemFormValues>({
    defaultValues: { description: "", quantity: 1, unit_price: 0, measuring_unit: "UND" },
  })

  const items = itemsData?.data ?? []

  const handleSubmit = async (values: InvoiceItemFormValues) => {
    if (editingItem) {
      await updateItem.mutateAsync({ itemId: Number(editingItem.id), data: values })
    } else {
      await createItem.mutateAsync(values)
    }
    form.reset()
    setEditingItem(null)
    setShowForm(false)
  }

  const handleEdit = (item: InvoiceItemResource) => {
    setEditingItem(item)
    setShowForm(true)
    form.reset({
      description: item.attributes.description,
      quantity: Number(item.attributes.quantity),
      unit_price: clearPrice(item.attributes.unit_price),
      sku: item.attributes.sku ?? undefined,
      tax_rate: item.attributes.tax_rate ? Number(item.attributes.tax_rate) : 0,
      measuring_unit: item.attributes.measuring_unit ?? "UND",
    })
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{t("invoices.items_dialog.title")}</DialogTitle>
          <DialogDescription>{t("invoices.items_dialog.description")}</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium">{t("invoices.items_dialog.items_count", { count: items.length })}</span>
            {!showForm && (
              <Button size="sm" onClick={() => { setEditingItem(null); form.reset({ description: "", quantity: 1, unit_price: 0, measuring_unit: "UND" }); setShowForm(true) }}>
                <Plus className="h-4 w-4 mr-2" />{t("invoices.items_dialog.add_item")}
              </Button>
            )}
          </div>
          <div className="border rounded-lg max-h-[300px] overflow-y-auto">
            {isLoading ? (
              <div className="p-8 text-center text-muted-foreground">{t("invoices.items_dialog.loading")}</div>
            ) : (
              <InvoiceItemsTable items={items} showForm={showForm} onEdit={handleEdit} onDelete={(id) => deleteItem.mutate(id)} t={t} />
            )}
          </div>
          {showForm && (
            <InvoiceItemForm form={form} editing={!!editingItem} onSubmit={handleSubmit} onCancel={() => { setShowForm(false); setEditingItem(null) }} isPending={createItem.isPending || updateItem.isPending} t={t} />
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}

import { UseFormReturn } from "react-hook-form"
import { Button } from "@/components/ui/button"
import { X } from "lucide-react"
import { TFunction } from "@/context/i18n-context"
import { InvoiceItemFields } from "./invoice-item-fields"

export interface InvoiceItemFormValues {
  description: string
  quantity: number
  unit_price: number
  sku?: string
  tax_rate?: number
  tax_category?: string
  discount_rate?: number
  measuring_unit?: string
}

interface ItemFormProps {
  form: UseFormReturn<InvoiceItemFormValues>
  editing: boolean
  onSubmit: (values: InvoiceItemFormValues) => void
  onCancel: () => void
  isPending: boolean
  t: TFunction
}

export function InvoiceItemForm({
  form,
  editing,
  onSubmit,
  onCancel,
  isPending,
  t,
}: ItemFormProps) {
  return (
    <div className="border rounded-lg p-4 bg-muted/30">
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-semibold">
          {editing ? t("invoices.items_dialog.edit_item") : t("invoices.items_dialog.new_item")}
        </h3>
        <Button variant="ghost" size="sm" onClick={onCancel}>
          <X className="h-4 w-4" />
        </Button>
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <InvoiceItemFields form={form} t={t} />

        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onCancel}>
            {t("invoices.items_dialog.cancel")}
          </Button>
          <Button type="submit" disabled={isPending}>
            {editing ? t("invoices.items_dialog.update") : t("invoices.items_dialog.add")}
          </Button>
        </div>
      </form>
    </div>
  )
}

import { useRouter } from "next/navigation"
import { useForm, useWatch } from "react-hook-form"
import { useInvoicesMutations } from "../hooks/useInvoicesMutations"
import { useInvoiceItems } from "../hooks/useInvoiceItems"
import { InvoiceItemsApi } from "../api-client/invoiceItems"
import { InvoiceFormProps, InvoiceFormValues } from "./invoice-form-types"
import { getDefaultInvoiceFormValues, buildCreateInvoiceBody } from "./invoice-form-helpers"
import type { ExpenseResource } from "@/modules/expenses/types/expenses"
import type { IncomeResource } from "@/modules/incomes/types/incomes"

export function useInvoiceFormState({ mode, id, initial_data }: InvoiceFormProps) {
  const router = useRouter()
  const { createInvoice, updateInvoice } = useInvoicesMutations()
  const form = useForm<InvoiceFormValues>({
    defaultValues: getDefaultInvoiceFormValues(initial_data),
  })

  const { data: existing_items_data } = useInvoiceItems(mode === "edit" && id ? Number(id) : 0)
  const existing_items = existing_items_data?.data ?? []
  const items = useWatch({ control: form.control, name: "items" }) ?? []
  const invoice_type = useWatch({ control: form.control, name: "type" })
  const selected_church_id = useWatch({ control: form.control, name: "church_id" })

  const handle_add_expense = (expense: ExpenseResource | null) => {
    if (!expense) return
    const current = form.getValues("items") ?? []
    const source_id = Number(expense.id)
    if (current.some((it) => it.source_type === "expense" && it.source_id === source_id)) return
    const next = [...current, { description: expense.attributes.name, quantity: 1, unit_price: Number(expense.attributes.amount), measuring_unit: "UND", source_type: "expense", source_id }]
    form.setValue("items", next)
    form.setValue("total_amount", next.reduce((sum, it) => sum + it.quantity * it.unit_price, 0))
  }

  const handle_add_income = (income: IncomeResource | null) => {
    if (!income) return
    const current = form.getValues("items") ?? []
    const source_id = Number(income.id)
    if (current.some((it) => it.source_type === "income" && it.source_id === source_id)) return
    const next = [...current, { description: income.attributes.name, quantity: 1, unit_price: Number(income.attributes.amount), measuring_unit: "UND", source_type: "income", source_id }]
    form.setValue("items", next)
    form.setValue("total_amount", next.reduce((sum, it) => sum + it.quantity * it.unit_price, 0))
  }

  const handle_remove_item = (index: number) => {
    const next = (form.getValues("items") ?? []).filter((_, i) => i !== index)
    form.setValue("items", next)
    form.setValue("total_amount", next.reduce((sum, it) => sum + it.quantity * it.unit_price, 0))
  }

  const on_submit = async (values: InvoiceFormValues) => {
    const body = buildCreateInvoiceBody(values)
    let invoice_id: number
    if (mode === "create") {
      const response = await createInvoice.mutateAsync(body)
      invoice_id = Number(response.data.id)
    } else {
      await updateInvoice.mutateAsync({ id: id!, data: body })
      invoice_id = Number(id!)
    }

    if (values.items?.length) {
      await Promise.all(
        values.items.map((it) =>
          InvoiceItemsApi.createItem(invoice_id, {
            description: it.description,
            quantity: it.quantity,
            unit_price: it.unit_price,
            measuring_unit: it.measuring_unit,
            sku: it.sku,
            tax_rate: it.tax_rate,
            discount_rate: it.discount_rate,
          })
        )
      )
    }
    router.push("/finances/invoices")
    router.refresh()
  }

  return {
    form,
    items,
    invoice_type,
    selected_church_id,
    existing_items,
    handle_add_expense,
    handle_add_income,
    handle_remove_item,
    on_submit,
    is_pending: createInvoice.isPending || updateInvoice.isPending,
  }
}

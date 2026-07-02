"use client"

import { useForm, useWatch } from "react-hook-form"
import { useRouter } from "next/navigation"
import { useTranslation } from "@/context/i18n-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import ChurchField from "@/components/forms/ChurchField"
import DateField from "@/components/forms/DateField"
import PriceField from "@/components/forms/PriceField"
import { CommercialUserCombobox } from "@/modules/commercial-users/components/commercial-user-combobox"
import { ExpenseCombobox } from "@/modules/expenses/components/expense-combobox"
import type { ExpenseResource } from "@/modules/expenses/types/expenses"
import { IncomeCombobox } from "@/modules/incomes/components/income-combobox"
import type { IncomeResource } from "@/modules/incomes/types/incomes"
import { useInvoicesMutations } from "../hooks/useInvoicesMutations"
import { useInvoiceItems } from "../hooks/useInvoiceItems"
import { InvoiceItemsApi } from "../api-client/invoiceItems"
import type { InvoiceAttributes, CreateInvoiceBody } from "../types/invoices"
import { Plus } from "lucide-react"

interface InvoiceFormValues {
  type: "sale" | "purchase"
  church_id?: number
  issue_date: Date
  due_date?: Date
  total_amount: number
  customer_name?: string
  customer_identification?: string
  customer_email?: string
  notes?: string
  prefix?: string
  commercial_user_id?: string
  send_immediately?: boolean
  items?: {
    description: string
    quantity: number
    unit_price: number
    sku?: string
    tax_rate?: number
    discount_rate?: number
    measuring_unit?: string
    source_type?: string
    source_id?: number
  }[]
}

interface InvoiceFormProps {
  mode: "create" | "edit"
  id?: string
  initial_data?: InvoiceAttributes
}

export function InvoiceForm({ mode, id, initial_data }: InvoiceFormProps) {
  const router = useRouter()
  const { t } = useTranslation()
  const { createInvoice, updateInvoice } = useInvoicesMutations()

  const form = useForm<InvoiceFormValues>({
    defaultValues: {
      type: (initial_data?.type as "sale" | "purchase") ?? "sale",
      church_id: initial_data?.church_id,
      issue_date: initial_data?.issue_date ? new Date(initial_data.issue_date) : new Date(),
      due_date: initial_data?.due_date ? new Date(initial_data.due_date) : undefined,
      total_amount: initial_data?.total_amount ? Number(initial_data.total_amount) : 0,
      customer_name: initial_data?.customer_name ?? "",
      customer_identification: initial_data?.customer_identification ?? "",
      customer_email: initial_data?.customer_email ?? "",
      notes: initial_data?.notes ?? "",
      prefix: initial_data?.prefix ?? "",
      commercial_user_id: initial_data?.commercial_user_id,
      send_immediately: false,
      items: [],
    },
  })

  const { data: existing_items_data } = useInvoiceItems(
    mode === "edit" && id ? Number(id) : 0
  )
  const existing_items = existing_items_data?.data ?? []

  const items = useWatch({ control: form.control, name: "items" }) ?? []
  const invoice_type = useWatch({ control: form.control, name: "type" })
  const selected_church_id = useWatch({ control: form.control, name: "church_id" })

  const handle_add_expense = (expense: ExpenseResource | null) => {
    if (!expense) return
    const current_items = form.getValues("items") ?? []
    const source_id = Number(expense.id)
    const is_duplicate = current_items.some(
      (item) => item.source_type === "expense" && item.source_id === source_id
    )
    if (is_duplicate) return

    const new_item = {
      description: expense.attributes.name,
      quantity: 1,
      unit_price: parseFloat(expense.attributes.amount),
      measuring_unit: "UND",
      source_type: "expense" as const,
      source_id,
    }
    const new_items = [...current_items, new_item]
    form.setValue("items", new_items)
    const new_total = new_items.reduce((sum, item) => sum + item.quantity * item.unit_price, 0)
    form.setValue("total_amount", new_total)
    if (!form.getValues("notes")) {
      form.setValue("notes", "Factura generada desde gastos")
    }
  }

  const handle_add_income = (income: IncomeResource | null) => {
    if (!income) return
    const current_items = form.getValues("items") ?? []
    const source_id = Number(income.id)
    const is_duplicate = current_items.some(
      (item) => item.source_type === "income" && item.source_id === source_id
    )
    if (is_duplicate) return

    const new_item = {
      description: income.attributes.name,
      quantity: 1,
      unit_price: parseFloat(income.attributes.amount),
      measuring_unit: "UND",
      source_type: "income" as const,
      source_id,
    }
    const new_items = [...current_items, new_item]
    form.setValue("items", new_items)
    const new_total = new_items.reduce((sum, item) => sum + item.quantity * item.unit_price, 0)
    form.setValue("total_amount", new_total)
    if (!form.getValues("notes")) {
      form.setValue("notes", "Factura generada desde ingresos")
    }
  }

  const handle_remove_item = (index: number) => {
    const current_items = form.getValues("items") ?? []
    const new_items = current_items.filter((_, i) => i !== index)
    form.setValue("items", new_items)
    const new_total = new_items.reduce((sum, item) => sum + item.quantity * item.unit_price, 0)
    form.setValue("total_amount", new_total)
  }

  const on_submit = async (values: InvoiceFormValues) => {
    const body: CreateInvoiceBody = {
      type: values.type,
      church_id: values.church_id,
      issue_date: values.issue_date.toISOString(),
      due_date: values.due_date?.toISOString(),
      total_amount: values.total_amount,
      customer_name: values.customer_name,
      customer_identification: values.customer_identification,
      customer_email: values.customer_email,
      notes: values.notes,
      prefix: values.prefix || undefined,
      commercial_user_id: values.commercial_user_id,
      send_immediately: values.send_immediately,
    }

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
        values.items.map((item) =>
          InvoiceItemsApi.createItem(invoice_id, {
            description: item.description,
            quantity: item.quantity,
            unit_price: item.unit_price,
            measuring_unit: item.measuring_unit,
            source_type: item.source_type,
            source_id: item.source_id,
            sku: item.sku,
            tax_rate: item.tax_rate,
            discount_rate: item.discount_rate,
          })
        )
      )
    }

    router.push("/finances/invoices")
    router.refresh()
  }

  const is_pending = createInvoice.isPending || updateInvoice.isPending

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(on_submit)} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t("invoices.form.general_info")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <FormField
              control={form.control}
              name="type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("invoices.form.type")}</FormLabel>
                  <Select
                    onValueChange={(value) => {
                      field.onChange(value)
                      form.setValue("items", [])
                      form.setValue("total_amount", 0)
                    }}
                    value={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder={t("invoices.form.type_placeholder")} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="sale">{t("invoices.form.type_sale")}</SelectItem>
                      <SelectItem value="purchase">{t("invoices.form.type_purchase")}</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <ChurchField form={form} name="church_id" label={t("invoices.form.church")} placeholder={t("invoices.form.church_placeholder")} />

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <FormField
                control={form.control}
                name="prefix"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("invoices.form.prefix")}</FormLabel>
                    <FormControl>
                      <Input placeholder="FACT" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DateField form={form} name="issue_date" label={t("invoices.form.issue_date")} placeholder={t("invoices.form.date_placeholder")} />
            </div>

            <DateField form={form} name="due_date" label={t("invoices.form.due_date")} placeholder={t("invoices.form.date_placeholder")} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              {invoice_type === "sale" ? t("invoices.form.add_from_incomes") : t("invoices.form.add_from_expenses")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {mode === "edit" && existing_items.length > 0 && (
              <div className="border rounded-md p-2 space-y-2">
                <h5 className="text-xs font-semibold text-muted-foreground">
                  {t("invoices.form.existing_items")}
                </h5>
                {existing_items.map((item) => (
                  <div
                    key={item.id}
                    className="flex justify-between items-center text-sm bg-muted/40 p-2 rounded"
                  >
                    <div className="flex flex-col">
                      <span>{item.attributes.description}</span>
                      <span className="text-xs text-muted-foreground">
                        {item.attributes.quantity} × ${Number(item.attributes.unit_price).toLocaleString()}
                      </span>
                    </div>
                    <span className="font-medium">
                      ${Number(item.attributes.total_amount).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div className="space-y-2">
              <Label>
                {invoice_type === "sale" ? t("invoices.form.add_income_item") : t("invoices.form.add_expense_item")}
              </Label>
              {invoice_type === "sale" ? (
                <IncomeCombobox
                  value={undefined}
                  onSelect={handle_add_income}
                  uninvoiced
                  churchId={selected_church_id}
                />
              ) : (
                <ExpenseCombobox
                  value={undefined}
                  onSelect={handle_add_expense}
                  uninvoiced
                  churchId={selected_church_id}
                />
              )}
              <p className="text-[0.8rem] text-muted-foreground">
                {invoice_type === "sale" ? t("invoices.form.income_hint") : t("invoices.form.expense_hint")}
              </p>
            </div>

            {items.length > 0 && (
              <div className="border rounded-md p-2 space-y-2">
                <h5 className="text-xs font-semibold text-muted-foreground">{t("invoices.form.selected_items")}</h5>
                {items.map((item, index) => (
                  <div
                    key={index}
                    className="flex justify-between items-center text-sm bg-muted/50 p-2 rounded"
                  >
                    <span>{item.description}</span>
                    <div className="flex items-center gap-2">
                      <span>${item.unit_price.toLocaleString()}</span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-6 w-6 p-0 text-destructive"
                        onClick={() => handle_remove_item(index)}
                      >
                        <span className="sr-only">{t("invoices.form.remove")}</span>
                        <Plus className="h-4 w-4 rotate-45" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t("invoices.form.customer_info")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <FormField
              control={form.control}
              name="commercial_user_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("invoices.form.commercial_user")}</FormLabel>
                  <FormControl>
                    <CommercialUserCombobox
                      value={field.value}
                      onSelect={(user) => {
                        field.onChange(user?.id)
                        form.setValue("customer_name", user?.attributes.name ?? "")
                        form.setValue("customer_identification", user?.attributes.document ?? "")
                        form.setValue("customer_email", user?.attributes.contact_information?.data.attributes.email ?? "")
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="customer_name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("invoices.form.customer_name")}</FormLabel>
                  <FormControl>
                    <Input placeholder={t("invoices.form.customer_name_placeholder")} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <FormField
                control={form.control}
                name="customer_identification"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("invoices.form.customer_id")}</FormLabel>
                    <FormControl>
                      <Input placeholder="NIT, CC..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="customer_email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("invoices.form.customer_email")}</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="cliente@ejemplo.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6 space-y-4">
            <PriceField form={form} name="total_amount" label={t("invoices.form.total_amount")} placeholder="0.00" />

            {mode === "create" && (
              <FormField
                control={form.control}
                name="send_immediately"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                    <FormControl>
                      <input
                        type="checkbox"
                        checked={field.value}
                        onChange={field.onChange}
                        className="h-4 w-4 rounded border-gray-300 mt-0.5"
                      />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel>{t("invoices.form.send_immediately")}</FormLabel>
                      <FormDescription>{t("invoices.form.send_immediately_hint")}</FormDescription>
                    </div>
                  </FormItem>
                )}
              />
            )}

            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("invoices.form.notes")}</FormLabel>
                  <FormControl>
                    <Textarea placeholder={t("invoices.form.notes_placeholder")} rows={3} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        <div className="flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={() => router.push("/finances/invoices")}>
            {t("invoices.form.cancel")}
          </Button>
          <Button type="submit" disabled={is_pending}>
            {is_pending
              ? t("invoices.form.saving")
              : mode === "create"
                ? t("invoices.form.create")
                : t("invoices.form.save")}
          </Button>
        </div>
      </form>
    </Form>
  )
}

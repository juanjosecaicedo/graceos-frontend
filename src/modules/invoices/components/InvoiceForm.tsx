"use client";

import { useForm, useWatch, Controller } from "react-hook-form";
import { useRouter } from "next/navigation";
import { useTranslation } from "@/context/i18n-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import ChruchComboboxField from "@/components/church-field";
import DateField from "@/components/form/date-field";
import PriceField from "@/components/form/price-field";
import { CommercialUserCombobox } from "@/modules/commercial-users/components/commercial-user-combobox";
import { ExpenseCombobox } from "@/modules/expenses/components/expense-combobox";
import type { ExpenseResource } from "@/modules/expenses/types/expenses";
import { IncomeCombobox } from "@/modules/incomes/components/income-combobox";
import type { IncomeResource } from "@/modules/incomes/types/incomes";
import { useInvoicesMutations } from "../hooks/useInvoicesMutations";
import { useInvoiceItems } from "../hooks/useInvoiceItems";
import { InvoiceItemsApi } from "../api-client/invoiceItems";
import type { InvoiceAttributes, CreateInvoiceBody } from "../types/invoices";
import { Plus } from "lucide-react";

interface InvoiceFormValues {
  type: "sale" | "purchase";
  church_id?: number;
  issue_date: Date;
  due_date?: Date;
  total_amount: number;
  customer_name?: string;
  customer_identification?: string;
  customer_email?: string;
  notes?: string;
  prefix?: string;
  commercial_user_id?: string;
  send_immediately?: boolean;
  items?: {
    description: string;
    quantity: number;
    unit_price: number;
    sku?: string;
    tax_rate?: number;
    discount_rate?: number;
    measuring_unit?: string;
    source_type?: string;
    source_id?: number;
  }[];
}

interface InvoiceFormProps {
  mode: "create" | "edit";
  id?: string;
  initial_data?: InvoiceAttributes;
}

export function InvoiceForm({ mode, id, initial_data }: InvoiceFormProps) {
  const router = useRouter();
  const { t } = useTranslation();
  const { createInvoice, updateInvoice } = useInvoicesMutations();

  const form = useForm<InvoiceFormValues>({
    defaultValues: {
      type: (initial_data?.type as "sale" | "purchase") ?? "sale",
      church_id: initial_data?.church_id,
      issue_date: initial_data?.issue_date
        ? new Date(initial_data.issue_date)
        : new Date(),
      due_date: initial_data?.due_date
        ? new Date(initial_data.due_date)
        : undefined,
      total_amount: initial_data?.total_amount
        ? Number(initial_data.total_amount)
        : 0,
      customer_name: initial_data?.customer_name ?? "",
      customer_identification: initial_data?.customer_identification ?? "",
      customer_email: initial_data?.customer_email ?? "",
      notes: initial_data?.notes ?? "",
      prefix: initial_data?.prefix ?? "",
      commercial_user_id: initial_data?.commercial_user_id ?? undefined,
      send_immediately: false,
      items: [],
    },
  });

  const { data: existing_items_data } = useInvoiceItems(
    mode === "edit" && id ? Number(id) : 0,
  );
  const existing_items = existing_items_data?.data ?? [];

  const items = useWatch({ control: form.control, name: "items" }) ?? [];
  const invoice_type = useWatch({ control: form.control, name: "type" });
  const selected_church_id = useWatch({
    control: form.control,
    name: "church_id",
  });

  const handle_add_expense = (expense: ExpenseResource | null) => {
    if (!expense) return;
    const current_items = form.getValues("items") ?? [];
    const source_id = Number(expense.id);
    const is_duplicate = current_items.some(
      (item) => item.source_type === "expense" && item.source_id === source_id,
    );
    if (is_duplicate) return;

    const new_item = {
      description: expense.attributes.name,
      quantity: 1,
      unit_price: Number(expense.attributes.amount),
      measuring_unit: "UND",
      source_type: "expense" as const,
      source_id,
    };
    const new_items = [...current_items, new_item];
    form.setValue("items", new_items);
    const new_total = new_items.reduce(
      (sum, item) => sum + item.quantity * item.unit_price,
      0,
    );
    form.setValue("total_amount", new_total);
    if (!form.getValues("notes")) {
      form.setValue("notes", "Factura generada desde gastos");
    }
  };

  const handle_add_income = (income: IncomeResource | null) => {
    if (!income) return;
    const current_items = form.getValues("items") ?? [];
    const source_id = Number(income.id);
    const is_duplicate = current_items.some(
      (item) => item.source_type === "income" && item.source_id === source_id,
    );
    if (is_duplicate) return;

    const new_item = {
      description: income.attributes.name,
      quantity: 1,
      unit_price: Number(income.attributes.amount),
      measuring_unit: "UND",
      source_type: "income" as const,
      source_id,
    };
    const new_items = [...current_items, new_item];
    form.setValue("items", new_items);
    const new_total = new_items.reduce(
      (sum, item) => sum + item.quantity * item.unit_price,
      0,
    );
    form.setValue("total_amount", new_total);
    if (!form.getValues("notes")) {
      form.setValue("notes", "Factura generada desde ingresos");
    }
  };

  const handle_remove_item = (index: number) => {
    const current_items = form.getValues("items") ?? [];
    const new_items = current_items.filter((_, i) => i !== index);
    form.setValue("items", new_items);
    const new_total = new_items.reduce(
      (sum, item) => sum + item.quantity * item.unit_price,
      0,
    );
    form.setValue("total_amount", new_total);
  };

  const on_submit = async (values: InvoiceFormValues) => {
    const body: CreateInvoiceBody = {
      type: values.type,
      church_id: values.church_id,
      issue_date: values.issue_date.toISOString().split("T")[0],
      due_date: values.due_date
        ? values.due_date.toISOString().split("T")[0]
        : undefined,
      total_amount: values.total_amount,
      customer_name: values.customer_name || undefined,
      customer_identification: values.customer_identification || undefined,
      customer_email: values.customer_email || undefined,
      notes: values.notes || undefined,
      prefix: values.prefix || undefined,
      commercial_user_id: values.commercial_user_id,
      send_immediately: values.send_immediately,
    };

    let invoice_id: number;

    if (mode === "create") {
      const response = await createInvoice.mutateAsync(body);
      invoice_id = Number(response.data.id);
    } else {
      await updateInvoice.mutateAsync({ id: id!, data: body });
      invoice_id = Number(id!);
    }

    if (values.items?.length) {
      await Promise.all(
        values.items.map((item) =>
          InvoiceItemsApi.createItem(invoice_id, {
            description: item.description,
            quantity: item.quantity,
            unit_price: item.unit_price,
            measuring_unit: item.measuring_unit,
            sku: item.sku,
            tax_rate: item.tax_rate,
            discount_rate: item.discount_rate,
          }),
        ),
      );
    }

    router.push("/finances/invoices");
    router.refresh();
  };

  const is_pending = createInvoice.isPending || updateInvoice.isPending;

  return (
    <form onSubmit={form.handleSubmit(on_submit)} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            {t("invoices.form.general_info")}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Controller
            control={form.control}
            name="type"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>
                  {t("invoices.form.type")}
                </FieldLabel>
                <Select
                  onValueChange={(value) => {
                    field.onChange(value);
                    form.setValue("items", []);
                    form.setValue("total_amount", 0);
                  }}
                  value={field.value}
                >
                  <SelectTrigger
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                  >
                    <SelectValue
                      placeholder={t("invoices.form.type_placeholder")}
                    />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sale">
                      {t("invoices.form.type_sale")}
                    </SelectItem>
                    <SelectItem value="purchase">
                      {t("invoices.form.type_purchase")}
                    </SelectItem>
                  </SelectContent>
                </Select>
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <Controller
            control={form.control}
            name="church_id"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>
                  {t("invoices.form.church")}
                </FieldLabel>
                <ChruchComboboxField
                  type="openField"
                  id={field.name}
                  aria-invalid={fieldState.invalid}
                  value={field.value ? Number(field.value) : undefined}
                  onChange={(val) =>
                    field.onChange(val ? Number(val) : undefined)
                  }
                  placeholder={t("invoices.form.church_placeholder")}
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Controller
              control={form.control}
              name="prefix"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>
                    {t("invoices.form.prefix")}
                  </FieldLabel>
                  <Input
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                    placeholder="FACT"
                    {...field}
                    value={field.value ?? ""}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <DateField
              form={form}
              name="issue_date"
              label={t("invoices.form.issue_date")}
              placeholder={t("invoices.form.date_placeholder")}
            />
          </div>

          <DateField
            form={form}
            name="due_date"
            label={t("invoices.form.due_date")}
            placeholder={t("invoices.form.date_placeholder")}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            {invoice_type === "sale"
              ? t("invoices.form.add_from_incomes")
              : t("invoices.form.add_from_expenses")}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {existing_items.length > 0 && (
            <div className="space-y-2">
              <Label className="text-sm text-muted-foreground">
                {t("invoices.form.current_items")}
              </Label>
              <div className="border rounded-md divide-y">
                {existing_items.map((item) => (
                  <div
                    key={item.id}
                    className="flex justify-between items-center p-2 text-sm"
                  >
                    <div className="flex flex-col">
                      <span>{item.attributes.description}</span>
                      <span className="text-xs text-muted-foreground">
                        {item.attributes.quantity} × $
                        {Number(item.attributes.unit_price).toLocaleString()}
                      </span>
                    </div>
                    <span className="font-medium">
                      $
                      {Number(
                        item.attributes.total_amount,
                      ).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-2">
            <Label>
              {invoice_type === "sale"
                ? t("invoices.form.add_income_item")
                : t("invoices.form.add_expense_item")}
            </Label>
            {invoice_type === "sale" ? (
              <IncomeCombobox
                onSelect={handle_add_income}
                churchId={selected_church_id}
              />
            ) : (
              <ExpenseCombobox
                onSelect={handle_add_expense}
                churchId={selected_church_id}
              />
            )}
            <p className="text-[0.8rem] text-muted-foreground">
              {invoice_type === "sale"
                ? t("invoices.form.income_hint")
                : t("invoices.form.expense_hint")}
            </p>
          </div>

          {items.length > 0 && (
            <div className="space-y-2">
              <div className="border rounded-md p-2 space-y-2">
                <h5 className="text-xs font-semibold text-muted-foreground">
                  {t("invoices.form.selected_items")}
                </h5>
                {items.map((item, index) => (
                  <div
                    key={index}
                    className="flex justify-between items-center text-sm p-1 hover:bg-muted/50 rounded"
                  >
                    <span>
                      {item.description} (x{item.quantity})
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">
                        ${(item.quantity * item.unit_price).toLocaleString()}
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-6 w-6 p-0 text-destructive"
                        onClick={() => handle_remove_item(index)}
                      >
                        <span className="sr-only">
                          {t("invoices.form.remove")}
                        </span>
                        <Plus className="h-4 w-4 rotate-45" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            {t("invoices.form.customer_info")}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Controller
            control={form.control}
            name="commercial_user_id"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>
                  {t("invoices.form.commercial_user")}
                </FieldLabel>
                <CommercialUserCombobox
                  value={field.value}
                  onSelect={(user) => {
                    field.onChange(user?.id);
                    form.setValue(
                      "customer_name",
                      user?.attributes.name ?? "",
                    );
                    form.setValue(
                      "customer_identification",
                      user?.attributes.document ?? "",
                    );
                    form.setValue(
                      "customer_email",
                      user?.attributes.contact_information?.data.attributes
                        .email ?? "",
                    );
                  }}
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <Controller
            control={form.control}
            name="customer_name"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>
                  {t("invoices.form.customer_name")}
                </FieldLabel>
                <Input
                  id={field.name}
                  aria-invalid={fieldState.invalid}
                  placeholder={t("invoices.form.customer_name_placeholder")}
                  {...field}
                  value={field.value ?? ""}
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Controller
              control={form.control}
              name="customer_identification"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>
                    {t("invoices.form.customer_id")}
                  </FieldLabel>
                  <Input
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                    placeholder="NIT, CC..."
                    {...field}
                    value={field.value ?? ""}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <Controller
              control={form.control}
              name="customer_email"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>
                    {t("invoices.form.customer_email")}
                  </FieldLabel>
                  <Input
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                    type="email"
                    placeholder="cliente@ejemplo.com"
                    {...field}
                    value={field.value ?? ""}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6 space-y-4">
          <PriceField
            form={form}
            name="total_amount"
            label={t("invoices.form.total_amount")}
            placeholder="0.00"
          />

          {mode === "create" && (
            <Controller
              control={form.control}
              name="send_immediately"
              render={({ field, fieldState }) => (
                <Field
                  orientation="horizontal"
                  data-invalid={fieldState.invalid}
                  className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4"
                >
                  <input
                    id={field.name}
                    type="checkbox"
                    checked={field.value ?? false}
                    onChange={field.onChange}
                    className="h-4 w-4 rounded border-gray-300 mt-0.5"
                  />
                  <FieldContent className="space-y-1 leading-none">
                    <FieldLabel htmlFor={field.name}>
                      {t("invoices.form.send_immediately")}
                    </FieldLabel>
                    <FieldDescription>
                      {t("invoices.form.send_immediately_hint")}
                    </FieldDescription>
                  </FieldContent>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          )}

          <Controller
            control={form.control}
            name="notes"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>
                  {t("invoices.form.notes")}
                </FieldLabel>
                <Textarea
                  id={field.name}
                  aria-invalid={fieldState.invalid}
                  placeholder={t("invoices.form.notes_placeholder")}
                  rows={3}
                  {...field}
                  value={field.value ?? ""}
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
        </CardContent>
      </Card>

      <div className="flex justify-end gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/finances/invoices")}
        >
          {t("invoices.form.cancel")}
        </Button>
        <Button type="submit" disabled={is_pending}>
          {is_pending
            ? t("invoices.form.saving")
            : mode === "create"
              ? t("invoices.form.create")
              : t("invoices.form.update")}
        </Button>
      </div>
    </form>
  );
}

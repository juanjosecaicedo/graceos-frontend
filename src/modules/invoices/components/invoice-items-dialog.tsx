"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type {
  InvoiceResource,
  InvoiceItemResource,
  CreateInvoiceItemBody,
} from "../types/invoices";
import { useTranslation } from "@/context/i18n-context";
import {
  useInvoiceItems,
  useCreateInvoiceItem,
  useUpdateInvoiceItem,
  useDeleteInvoiceItem,
} from "../hooks/useInvoiceItems";
import { clearPrice, formatPrice } from "@/lib/utils";
import { Trash2, Edit, Plus, X } from "lucide-react";

interface InvoiceItemFormValues {
  description: string;
  quantity: number;
  unit_price: number;
  sku?: string;
  tax_rate?: number;
  tax_category?: string;
  discount_rate?: number;
  measuring_unit?: string;
}

interface InvoiceItemsDialogProps {
  invoice: InvoiceResource | null;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export function InvoiceItemsDialog({
  invoice,
  isOpen,
  onOpenChange,
}: InvoiceItemsDialogProps) {
  const { t } = useTranslation();
  const [editing_item, set_editing_item] = useState<InvoiceItemResource | null>(
    null,
  );
  const [show_form, set_show_form] = useState(false);

  const invoice_id = invoice ? Number(invoice.id) : 0;

  const { data: items_data, isLoading } = useInvoiceItems(invoice_id);
  const create_item = useCreateInvoiceItem(invoice_id);
  const update_item = useUpdateInvoiceItem(invoice_id);
  const delete_item = useDeleteInvoiceItem(invoice_id);

  const form = useForm<InvoiceItemFormValues>({
    defaultValues: {
      description: "",
      quantity: 1,
      unit_price: 0,
      tax_rate: 0,
      discount_rate: 0,
      measuring_unit: "UND",
    },
  });

  const items = items_data?.data ?? [];

  const handle_submit = async (values: InvoiceItemFormValues) => {
    const body: CreateInvoiceItemBody = {
      description: values.description,
      quantity: values.quantity,
      unit_price: values.unit_price,
      sku: values.sku || undefined,
      tax_rate: values.tax_rate,
      tax_category: values.tax_category || undefined,
      discount_rate: values.discount_rate,
      measuring_unit: values.measuring_unit,
    };

    if (editing_item) {
      await update_item.mutateAsync({
        itemId: Number(editing_item.id),
        data: body,
      });
    } else {
      await create_item.mutateAsync(body);
    }

    form.reset();
    set_editing_item(null);
    set_show_form(false);
  };

  const handle_edit = (item: InvoiceItemResource) => {
    set_editing_item(item);
    set_show_form(true);
    form.reset({
      description: item.attributes.description,
      quantity: Number(item.attributes.quantity),
      unit_price: clearPrice(item.attributes.unit_price),
      sku: item.attributes.sku ?? undefined,
      tax_rate: item.attributes.tax_rate ? Number(item.attributes.tax_rate) : 0,
      tax_category: item.attributes.tax_category ?? undefined,
      discount_rate: item.attributes.discount_rate
        ? Number(item.attributes.discount_rate)
        : 0,
      measuring_unit: item.attributes.measuring_unit ?? "UND",
    });
  };

  const handle_delete = async (item_id: number) => {
    if (confirm(t("invoices.items_dialog.delete_confirm"))) {
      await delete_item.mutateAsync(item_id);
    }
  };

  const handle_cancel = () => {
    form.reset();
    set_editing_item(null);
    set_show_form(false);
  };

  const handle_add_new = () => {
    set_editing_item(null);
    set_show_form(true);
    form.reset({
      description: "",
      quantity: 1,
      unit_price: 0,
      tax_rate: 0,
      discount_rate: 0,
      measuring_unit: "UND",
    });
  };

  if (!invoice) return null;

  const {
    invoice_number,
    customer_name,
    subtotal_amount,
    tax_amount,
    total_amount,
  } = invoice.attributes;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{t("invoices.items_dialog.title")}</DialogTitle>
          <DialogDescription>
            {t("invoices.items_dialog.description_prefix")}
            {invoice_number} —{" "}
            {customer_name || t("invoices.items_dialog.no_customer")}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="border rounded-lg">
            <div className="bg-muted p-3">
              <div className="flex justify-between items-center">
                <h3 className="font-semibold">
                  {t("invoices.items_dialog.items_count")} ({items.length})
                </h3>
                {!show_form && (
                  <Button
                    size="sm"
                    onClick={handle_add_new}
                    disabled={isLoading}
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    {t("invoices.items_dialog.add_item")}
                  </Button>
                )}
              </div>
            </div>

            {isLoading ? (
              <div className="p-8 text-center text-muted-foreground">
                {t("invoices.items_dialog.loading")}
              </div>
            ) : items.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">
                {t("invoices.items_dialog.empty")}
              </div>
            ) : (
              <div className="divide-y">
                {items.map((item) => (
                  <div key={item.id} className="p-4 hover:bg-muted/50">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="font-medium">
                          {item.attributes.description}
                        </div>
                        {item.attributes.sku && (
                          <div className="text-sm text-muted-foreground">
                            SKU: {item.attributes.sku}
                          </div>
                        )}
                        <div className="text-sm text-muted-foreground mt-1">
                          {item.attributes.quantity} x $
                          {formatPrice(item.attributes.unit_price)} = $
                          {formatPrice(item.attributes.total_amount)}
                        </div>
                        {item.attributes.tax_rate &&
                          Number(item.attributes.tax_rate) > 0 && (
                            <div className="text-xs text-muted-foreground">
                              {t("invoices.items_dialog.iva_label")}{" "}
                              {item.attributes.tax_rate}%: $
                              {formatPrice(item.attributes.tax_amount ?? "0")}
                            </div>
                          )}
                        {item.attributes.discount_rate &&
                          Number(item.attributes.discount_rate) > 0 && (
                            <div className="text-xs text-muted-foreground">
                              {t("invoices.items_dialog.discount_label")}{" "}
                              {item.attributes.discount_rate}%: -$
                              {formatPrice(
                                item.attributes.discount_amount ?? "0",
                              )}
                            </div>
                          )}
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handle_edit(item)}
                          disabled={show_form}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handle_delete(Number(item.id))}
                          disabled={items.length <= 1 || show_form}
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

          {show_form && (
            <div className="border rounded-lg p-4 bg-muted/30">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-semibold">
                  {editing_item
                    ? t("invoices.items_dialog.edit_item")
                    : t("invoices.items_dialog.new_item")}
                </h3>
                <Button variant="ghost" size="sm" onClick={handle_cancel}>
                  <X className="h-4 w-4" />
                </Button>
              </div>

              <form
                onSubmit={form.handleSubmit(handle_submit)}
                className="space-y-4"
              >
                <div className="grid grid-cols-2 gap-4">
                  <Controller
                    control={form.control}
                    name="description"
                    render={({ field, fieldState }) => (
                      <Field
                        data-invalid={fieldState.invalid}
                        className="col-span-2"
                      >
                        <FieldLabel htmlFor={field.name}>
                          {t("invoices.items_dialog.description")}
                        </FieldLabel>
                        <Input
                          id={field.name}
                          aria-invalid={fieldState.invalid}
                          placeholder={t(
                            "invoices.items_dialog.description_placeholder",
                          )}
                          {...field}
                        />
                        {fieldState.invalid && (
                          <FieldError errors={[fieldState.error]} />
                        )}
                      </Field>
                    )}
                  />

                  <Controller
                    control={form.control}
                    name="sku"
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={field.name}>
                          {t("invoices.items_dialog.sku")}
                        </FieldLabel>
                        <Input
                          id={field.name}
                          aria-invalid={fieldState.invalid}
                          placeholder={t(
                            "invoices.items_dialog.sku_placeholder",
                          )}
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
                    name="measuring_unit"
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={field.name}>
                          {t("invoices.items_dialog.measuring_unit")}
                        </FieldLabel>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}
                        >
                          <SelectTrigger
                            id={field.name}
                            aria-invalid={fieldState.invalid}
                          >
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="UND">
                              {t("invoices.items_dialog.unit_und")}
                            </SelectItem>
                            <SelectItem value="KG">
                              {t("invoices.items_dialog.unit_kg")}
                            </SelectItem>
                            <SelectItem value="LB">
                              {t("invoices.items_dialog.unit_lb")}
                            </SelectItem>
                            <SelectItem value="M">
                              {t("invoices.items_dialog.unit_m")}
                            </SelectItem>
                            <SelectItem value="L">
                              {t("invoices.items_dialog.unit_l")}
                            </SelectItem>
                            <SelectItem value="HR">
                              {t("invoices.items_dialog.unit_hr")}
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
                    name="quantity"
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={field.name}>
                          {t("invoices.items_dialog.quantity")}
                        </FieldLabel>
                        <Input
                          id={field.name}
                          aria-invalid={fieldState.invalid}
                          type="number"
                          step="0.01"
                          {...field}
                          onChange={(e) =>
                            field.onChange(parseFloat(e.target.value) || 0)
                          }
                        />
                        {fieldState.invalid && (
                          <FieldError errors={[fieldState.error]} />
                        )}
                      </Field>
                    )}
                  />

                  <Controller
                    control={form.control}
                    name="unit_price"
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={field.name}>
                          {t("invoices.items_dialog.unit_price")}
                        </FieldLabel>
                        <Input
                          id={field.name}
                          aria-invalid={fieldState.invalid}
                          type="number"
                          step="0.01"
                          {...field}
                          onChange={(e) =>
                            field.onChange(parseFloat(e.target.value) || 0)
                          }
                        />
                        {fieldState.invalid && (
                          <FieldError errors={[fieldState.error]} />
                        )}
                      </Field>
                    )}
                  />

                  <Controller
                    control={form.control}
                    name="discount_rate"
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={field.name}>
                          {t("invoices.items_dialog.discount")}
                        </FieldLabel>
                        <Input
                          id={field.name}
                          aria-invalid={fieldState.invalid}
                          type="number"
                          step="0.01"
                          max="100"
                          {...field}
                          onChange={(e) =>
                            field.onChange(parseFloat(e.target.value) || 0)
                          }
                        />
                        {fieldState.invalid && (
                          <FieldError errors={[fieldState.error]} />
                        )}
                      </Field>
                    )}
                  />

                  <Controller
                    control={form.control}
                    name="tax_rate"
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={field.name}>
                          {t("invoices.items_dialog.tax_rate")}
                        </FieldLabel>
                        <Input
                          id={field.name}
                          aria-invalid={fieldState.invalid}
                          type="number"
                          step="0.01"
                          max="100"
                          {...field}
                          onChange={(e) =>
                            field.onChange(parseFloat(e.target.value) || 0)
                          }
                        />
                        {fieldState.invalid && (
                          <FieldError errors={[fieldState.error]} />
                        )}
                      </Field>
                    )}
                  />
                </div>

                <div className="flex justify-end gap-2 pt-4 border-t">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handle_cancel}
                  >
                    {t("invoices.items_dialog.cancel")}
                  </Button>
                  <Button
                    type="submit"
                    disabled={
                      form.formState.isSubmitting ||
                      create_item.isPending ||
                      update_item.isPending
                    }
                  >
                    {form.formState.isSubmitting ||
                    create_item.isPending ||
                    update_item.isPending
                      ? t("invoices.items_dialog.saving")
                      : editing_item
                        ? t("invoices.items_dialog.update")
                        : t("invoices.items_dialog.add")}
                  </Button>
                </div>
              </form>
            </div>
          )}

          <div className="border rounded-lg p-4 bg-muted/30">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>{t("invoices.items_dialog.subtotal")}</span>
                <span className="font-medium">
                  ${formatPrice(subtotal_amount ?? total_amount)}
                </span>
              </div>
              {tax_amount && Number(tax_amount) > 0 && (
                <div className="flex justify-between text-sm">
                  <span>{t("invoices.items_dialog.tax")}</span>
                  <span className="font-medium">${formatPrice(tax_amount)}</span>
                </div>
              )}
              <div className="flex justify-between text-lg font-bold border-t pt-2">
                <span>{t("invoices.items_dialog.total")}</span>
                <span>${formatPrice(total_amount)}</span>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

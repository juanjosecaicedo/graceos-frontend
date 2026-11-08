import { UseFormReturn, Controller } from "react-hook-form"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { TFunction } from "@/context/i18n-context"
import type { InvoiceItemFormValues } from "./invoice-item-form"

interface InvoiceItemFieldsProps {
  form: UseFormReturn<InvoiceItemFormValues>
  t: TFunction
}

export function InvoiceItemFields({ form, t }: InvoiceItemFieldsProps) {
  return (
    <div className="grid grid-cols-2 gap-4">
      <Controller
        control={form.control}
        name="description"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid} className="col-span-2">
            <FieldLabel htmlFor={field.name}>{t("invoices.items_dialog.description")}</FieldLabel>
            <Input id={field.name} aria-invalid={fieldState.invalid} placeholder={t("invoices.items_dialog.description_placeholder")} {...field} />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      <Controller
        control={form.control}
        name="sku"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>{t("invoices.items_dialog.sku")}</FieldLabel>
            <Input id={field.name} aria-invalid={fieldState.invalid} placeholder={t("invoices.items_dialog.sku_placeholder")} {...field} value={field.value ?? ""} />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      <Controller
        control={form.control}
        name="measuring_unit"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>{t("invoices.items_dialog.measuring_unit")}</FieldLabel>
            <Select onValueChange={field.onChange} value={field.value}>
              <SelectTrigger id={field.name} aria-invalid={fieldState.invalid}><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="UND">{t("invoices.items_dialog.unit_und")}</SelectItem>
                <SelectItem value="KG">{t("invoices.items_dialog.unit_kg")}</SelectItem>
                <SelectItem value="LB">{t("invoices.items_dialog.unit_lb")}</SelectItem>
                <SelectItem value="M">{t("invoices.items_dialog.unit_m")}</SelectItem>
                <SelectItem value="L">{t("invoices.items_dialog.unit_l")}</SelectItem>
                <SelectItem value="HR">{t("invoices.items_dialog.unit_hr")}</SelectItem>
              </SelectContent>
            </Select>
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      <Controller
        control={form.control}
        name="quantity"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>{t("invoices.items_dialog.quantity")}</FieldLabel>
            <Input id={field.name} aria-invalid={fieldState.invalid} type="number" step="0.01" {...field} onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)} />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      <Controller
        control={form.control}
        name="unit_price"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>{t("invoices.items_dialog.unit_price")}</FieldLabel>
            <Input id={field.name} aria-invalid={fieldState.invalid} type="number" step="0.01" {...field} onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)} />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
    </div>
  )
}


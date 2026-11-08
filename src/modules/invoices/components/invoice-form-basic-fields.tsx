import { UseFormReturn, Controller } from "react-hook-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import ChruchComboboxField from "@/components/church-field";
import DateField from "@/components/form/date-field";
import { InvoiceFormValues } from "./invoice-form-types";
import { TFunction } from "@/context/i18n-context";

interface BasicFieldsProps {
  form: UseFormReturn<InvoiceFormValues>;
  t: TFunction;
}

export function InvoiceFormBasicFields({ form, t }: BasicFieldsProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{t("invoices.form.general_info")}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Controller
          control={form.control}
          name="type"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("invoices.form.type")}</FieldLabel>
              <Select
                onValueChange={(value) => {
                  field.onChange(value);
                  form.setValue("items", []);
                  form.setValue("total_amount", 0);
                }}
                value={field.value}
              >
                <SelectTrigger id={field.name} aria-invalid={fieldState.invalid}>
                  <SelectValue placeholder={t("invoices.form.type_placeholder")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sale">{t("invoices.form.type_sale")}</SelectItem>
                  <SelectItem value="purchase">{t("invoices.form.type_purchase")}</SelectItem>
                </SelectContent>
              </Select>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          control={form.control}
          name="church_id"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("invoices.form.church")}</FieldLabel>
              <ChruchComboboxField
                type="openField"
                id={field.name}
                aria-invalid={fieldState.invalid}
                value={field.value ? Number(field.value) : undefined}
                onChange={(val) => field.onChange(val ? Number(val) : undefined)}
                placeholder={t("invoices.form.church_placeholder")}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Controller
            control={form.control}
            name="prefix"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>{t("invoices.form.prefix")}</FieldLabel>
                <Input id={field.name} aria-invalid={fieldState.invalid} placeholder="FACT" {...field} value={field.value ?? ""} />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
          <DateField form={form} name="issue_date" label={t("invoices.form.issue_date")} placeholder={t("invoices.form.date_placeholder")} />
        </div>

        <DateField form={form} name="due_date" label={t("invoices.form.due_date")} placeholder={t("invoices.form.date_placeholder")} />
      </CardContent>
    </Card>
  );
}


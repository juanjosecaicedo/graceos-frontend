import { UseFormReturn, Controller } from "react-hook-form";
import { Card, CardContent } from "@/components/ui/card";
import { Field, FieldContent, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import PriceField from "@/components/form/price-field";
import { InvoiceFormValues } from "./invoice-form-types";
import { TFunction } from "@/context/i18n-context";

interface TotalsProps {
  form: UseFormReturn<InvoiceFormValues>;
  mode: "create" | "edit";
  isPending: boolean;
  onCancel: () => void;
  t: TFunction;
}

export function InvoiceFormTotals({ form, mode, isPending, onCancel, t }: TotalsProps) {
  return (
    <>
      <Card>
        <CardContent className="pt-6 space-y-4">
          <PriceField form={form} name="total_amount" label={t("invoices.form.total_amount")} placeholder="0.00" />

          {mode === "create" && (
            <Controller
              control={form.control}
              name="send_immediately"
              render={({ field, fieldState }) => (
                <Field orientation="horizontal" data-invalid={fieldState.invalid} className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                  <input id={field.name} type="checkbox" checked={field.value ?? false} onChange={field.onChange} className="h-4 w-4 rounded border-gray-300 mt-0.5" />
                  <FieldContent className="space-y-1 leading-none">
                    <FieldLabel htmlFor={field.name}>{t("invoices.form.send_immediately")}</FieldLabel>
                    <FieldDescription>{t("invoices.form.send_immediately_hint")}</FieldDescription>
                  </FieldContent>
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
          )}

          <Controller
            control={form.control}
            name="notes"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>{t("invoices.form.notes")}</FieldLabel>
                <Textarea id={field.name} aria-invalid={fieldState.invalid} placeholder={t("invoices.form.notes_placeholder")} rows={3} {...field} value={field.value ?? ""} />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
        </CardContent>
      </Card>

      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" onClick={onCancel}>{t("invoices.form.cancel")}</Button>
        <Button type="submit" disabled={isPending}>
          {isPending ? t("invoices.form.saving") : mode === "create" ? t("invoices.form.create") : t("invoices.form.update")}
        </Button>
      </div>
    </>
  );
}


import { UseFormReturn, Controller } from "react-hook-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { CommercialUserCombobox } from "@/modules/commercial-users/components/commercial-user-combobox";
import { InvoiceFormValues } from "./invoice-form-types";
import { TFunction } from "@/context/i18n-context";

interface CustomerFieldsProps {
  form: UseFormReturn<InvoiceFormValues>;
  t: TFunction;
}

export function InvoiceFormCustomerFields({ form, t }: CustomerFieldsProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{t("invoices.form.customer_info")}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Controller
          control={form.control}
          name="commercial_user_id"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("invoices.form.commercial_user")}</FieldLabel>
              <CommercialUserCombobox
                value={field.value}
                onSelect={(user) => {
                  field.onChange(user?.id);
                  form.setValue("customer_name", user?.attributes.name ?? "");
                  form.setValue("customer_identification", user?.attributes.document ?? "");
                  form.setValue("customer_email", user?.attributes.contact_information?.data.attributes.email ?? "");
                }}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          control={form.control}
          name="customer_name"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("invoices.form.customer_name")}</FieldLabel>
              <Input id={field.name} aria-invalid={fieldState.invalid} placeholder={t("invoices.form.customer_name_placeholder")} {...field} value={field.value ?? ""} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Controller
            control={form.control}
            name="customer_identification"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>{t("invoices.form.customer_id")}</FieldLabel>
                <Input id={field.name} aria-invalid={fieldState.invalid} placeholder="NIT, CC..." {...field} value={field.value ?? ""} />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
          <Controller
            control={form.control}
            name="customer_email"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>{t("invoices.form.customer_email")}</FieldLabel>
                <Input id={field.name} aria-invalid={fieldState.invalid} type="email" placeholder="cliente@ejemplo.com" {...field} value={field.value ?? ""} />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
        </div>
      </CardContent>
    </Card>
  );
}


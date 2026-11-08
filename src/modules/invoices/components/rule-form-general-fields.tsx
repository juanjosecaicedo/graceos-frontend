import { UseFormReturn, Controller } from "react-hook-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import ChruchComboboxField from "@/components/church-field";
import { RuleFormData } from "./rule-form-types";
import { TFunction } from "@/context/i18n-context";

interface GeneralFieldsProps {
  form: UseFormReturn<RuleFormData>;
  t: TFunction;
}

export function RuleFormGeneralFields({ form, t }: GeneralFieldsProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("invoices.rule_form.general_info")}</CardTitle>
        <CardDescription>{t("invoices.rule_form.general_info_desc")}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Controller
          control={form.control}
          name="name"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("invoices.rule_form.name")}</FieldLabel>
              <Input id={field.name} aria-invalid={fieldState.invalid} placeholder={t("invoices.rule_form.name_placeholder")} {...field} />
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

        <Controller
          control={form.control}
          name="description"
          render={({ field }) => (
            <Field>
              <FieldLabel htmlFor={field.name}>{t("invoices.rule_form.description")}</FieldLabel>
              <Textarea id={field.name} placeholder={t("invoices.rule_form.description_placeholder")} rows={2} {...field} value={field.value ?? ""} />
            </Field>
          )}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Controller
            control={form.control}
            name="priority"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>{t("invoices.rule_form.priority")}</FieldLabel>
                <Input id={field.name} aria-invalid={fieldState.invalid} type="number" min="0" value={field.value ?? 0} onChange={(e) => field.onChange(parseInt(e.target.value) || 0)} />
                <FieldDescription>{t("invoices.rule_form.priority_hint")}</FieldDescription>
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />

          <Controller
            control={form.control}
            name="active"
            render={({ field }) => (
              <Field className="flex flex-row items-center justify-between rounded-lg border p-4">
                <div className="space-y-0.5">
                  <FieldLabel htmlFor={field.name}>{t("invoices.rule_form.active")}</FieldLabel>
                  <FieldDescription>{t("invoices.rule_form.active_hint")}</FieldDescription>
                </div>
                <Switch id={field.name} checked={field.value} onCheckedChange={field.onChange} />
              </Field>
            )}
          />
        </div>
      </CardContent>
    </Card>
  );
}


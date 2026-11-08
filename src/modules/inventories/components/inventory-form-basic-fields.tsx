"use client";

import { Controller, UseFormReturn } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import ChurchField from "@/components/forms/ChurchField";
import { InventoryFormData } from "../validations";
import { InventoryCondition } from "../types";

const conditionsList: InventoryCondition[] = [
  "new", "used", "good", "repaired", "damaged", "out_of_service",
];

interface Props {
  form: UseFormReturn<InventoryFormData>;
  isSubmitting?: boolean;
  t: (key: string) => string;
}

export function InventoryFormBasicFields({ form, isSubmitting = false, t }: Props) {
  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Controller
          name="code" control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("inventories.fields.code")} *</FieldLabel>
              <Input {...field} id={field.name} placeholder={t("inventories.fields.code_placeholder")} disabled={isSubmitting} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          name="name" control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("inventories.fields.name")} *</FieldLabel>
              <Input {...field} id={field.name} placeholder={t("inventories.fields.name_placeholder")} disabled={isSubmitting} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Controller
          name="condition" control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("inventories.fields.condition")} *</FieldLabel>
              <Select value={field.value} onValueChange={field.onChange} disabled={isSubmitting}>
                <SelectTrigger id={field.name} className="w-full"><SelectValue placeholder={t("inventories.fields.condition_placeholder")} /></SelectTrigger>
                <SelectContent>
                  {conditionsList.map((c) => (<SelectItem key={c} value={c}>{t(`inventories.conditions.${c}`)}</SelectItem>))}
                </SelectContent>
              </Select>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          name="location" control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("inventories.fields.location")} *</FieldLabel>
              <Input {...field} id={field.name} placeholder={t("inventories.fields.location_placeholder")} disabled={isSubmitting} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Controller
          name="quantity" control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("inventories.fields.quantity")} *</FieldLabel>
              <Input {...field} id={field.name} type="number" min={0} disabled={isSubmitting} value={field.value ?? ""} onChange={(e) => field.onChange(parseInt(e.target.value) || 0)} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <ChurchField form={form} name="church_id" label={t("inventories.fields.church") + " *"} placeholder={t("inventories.fields.church_placeholder")} disabled={isSubmitting} />
      </div>
    </>
  );
}


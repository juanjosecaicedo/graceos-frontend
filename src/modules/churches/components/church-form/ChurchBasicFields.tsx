"use client";

import { Controller, type Control } from "react-hook-form";
import type { ChurchFormData } from "@/modules/churches/validations";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useTranslation } from "@/context/i18n-context";

interface Props {
  control: Control<ChurchFormData>;
}

export function ChurchBasicFields({ control }: Props) {
  const { t } = useTranslation();

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Controller
          control={control}
          name="name"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("churches.form.name_label")}</FieldLabel>
              <Input {...field} id={field.name} aria-invalid={fieldState.invalid} placeholder={t("churches.form.name_placeholder")} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          control={control}
          name="type"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("churches.form.type_label")}</FieldLabel>
              <Select onValueChange={field.onChange} value={field.value ?? ""}>
                <SelectTrigger id={field.name} aria-invalid={fieldState.invalid} className="w-full">
                  <SelectValue placeholder={t("churches.form.type_placeholder")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="church">{t("churches.types.church")}</SelectItem>
                  <SelectItem value="child_church">{t("churches.types.child_church")}</SelectItem>
                  <SelectItem value="cell">{t("churches.types.cell")}</SelectItem>
                  <SelectItem value="preaching_point">{t("churches.types.preaching_point")}</SelectItem>
                  <SelectItem value="mission_field">{t("churches.types.mission_field")}</SelectItem>
                </SelectContent>
              </Select>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Controller
          control={control}
          name="foundation_date"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("churches.form.foundation_date_label")}</FieldLabel>
              <Input {...field} type="date" id={field.name} aria-invalid={fieldState.invalid} placeholder={t("churches.form.foundation_date_placeholder")} value={field.value ?? ""} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          control={control}
          name="status"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("churches.form.status_label")}</FieldLabel>
              <Select onValueChange={field.onChange} value={field.value ?? ""}>
                <SelectTrigger id={field.name} aria-invalid={fieldState.invalid} className="w-full">
                  <SelectValue placeholder={t("churches.form.status_placeholder")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">{t("churches.statuses.active")}</SelectItem>
                  <SelectItem value="development">{t("churches.statuses.development")}</SelectItem>
                  <SelectItem value="inactive">{t("churches.statuses.inactive")}</SelectItem>
                  <SelectItem value="closed">{t("churches.statuses.closed")}</SelectItem>
                </SelectContent>
              </Select>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </div>
    </>
  );
}


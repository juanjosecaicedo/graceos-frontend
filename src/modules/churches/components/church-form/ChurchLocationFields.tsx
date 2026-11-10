"use client";

import { Controller, type Control, type UseFormSetValue } from "react-hook-form";
import type { ChurchFormData } from "@/modules/churches/validations";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { CountryField } from "@/components/form/country-field";
import { useTranslation } from "@/context/i18n-context";
import { ChurchGeoLocationFields } from "./ChurchGeoLocationFields";

interface Props {
  control: Control<ChurchFormData>;
  setValue: UseFormSetValue<ChurchFormData>;
}

export function ChurchLocationFields({ control, setValue }: Props) {
  const { t } = useTranslation();

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Controller
          control={control}
          name="address"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("churches.form.address_label")}</FieldLabel>
              <Input {...field} id={field.name} aria-invalid={fieldState.invalid} placeholder={t("churches.form.address_placeholder")} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <ChurchGeoLocationFields control={control} setValue={setValue} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <CountryField control={control} name="country" label={t("churches.form.country_label")} placeholder={t("churches.form.country_placeholder")} />
        <Controller
          control={control}
          name="city"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("churches.form.city_label")}</FieldLabel>
              <Input {...field} id={field.name} aria-invalid={fieldState.invalid} placeholder={t("churches.form.city_placeholder")} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          control={control}
          name="state"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("churches.form.state_label")}</FieldLabel>
              <Input {...field} id={field.name} aria-invalid={fieldState.invalid} placeholder={t("churches.form.state_placeholder")} value={field.value ?? ""} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </div>
    </>
  );
}

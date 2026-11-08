"use client";

import { Controller, UseFormReturn } from "react-hook-form";
import { Field, FieldLabel, FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import ChruchComboboxField from "@/components/church-field";
import { useTranslation } from "@/context/i18n-context";
import { NewsFormData } from "../validations";

interface NewsFormMainFieldsProps {
  form: UseFormReturn<NewsFormData>;
}

export function NewsFormMainFields({ form }: NewsFormMainFieldsProps) {
  const { t } = useTranslation();

  return (
    <>
      <Controller
        control={form.control}
        name="title"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>
              {t("news.form.title_label")}
            </FieldLabel>
            <Input
              id={field.name}
              placeholder={t("news.form.title_placeholder")}
              aria-invalid={fieldState.invalid}
              {...field}
            />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      <Controller
        control={form.control}
        name="church_id"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>
              {t("news.form.church_label")}
            </FieldLabel>
            <ChruchComboboxField
              type="openField"
              id={field.name}
              aria-invalid={fieldState.invalid}
              value={field.value ? Number(field.value) : undefined}
              onChange={(val) =>
                field.onChange(val !== undefined && val !== null ? Number(val) : null)
              }
              placeholder={t("news.form.church_placeholder")}
            />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
    </>
  );
}


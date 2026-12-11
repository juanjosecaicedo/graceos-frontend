"use client";

import { Controller, UseFormReturn } from "react-hook-form";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useTranslation } from "@/context/i18n-context";
import { ThemeFormValues } from "../../validations";

export function ThemeTitleFields({ form }: { form: UseFormReturn<ThemeFormValues> }) {
  const { t } = useTranslation();

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Controller control={form.control} name="title" render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor="theme-title">{t("word_search.form.title_label")} *</FieldLabel>
          <Input id="theme-title" {...field} aria-invalid={fieldState.invalid} placeholder={t("word_search.form.theme_title_placeholder")} />
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )} />
      <Controller control={form.control} name="reference" render={({ field }) => (
        <Field>
          <FieldLabel htmlFor="theme-reference">{t("word_search.form.passage_label")}</FieldLabel>
          <Input id="theme-reference" {...field} placeholder={t("word_search.form.passage_placeholder")} />
        </Field>
      )} />
    </div>
  );
}

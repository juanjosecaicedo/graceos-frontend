"use client";

import { Controller, UseFormReturn } from "react-hook-form";
import { Field, FieldError, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useTranslation } from "@/context/i18n-context";
import { CompetitionFormValues } from "../../validations/competition";

const TEXT_FIELDS = [
  { name: "description", rows: 3 },
  { name: "prize", rows: 2 },
] as const;

/** Name, description and prize of a competition. */
export function CompetitionBasicFields({ form }: { form: UseFormReturn<CompetitionFormValues> }) {
  const { t } = useTranslation();

  return (
    <FieldSet>
      <FieldLegend>{t("daily_challenges.competitions.form.info_legend")}</FieldLegend>
      <Controller control={form.control} name="name" render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor="name">{`${t("daily_challenges.competitions.form.name")} *`}</FieldLabel>
          <Input id="name" {...field} placeholder={t("daily_challenges.competitions.form.name_placeholder")} aria-invalid={fieldState.invalid} />
          <FieldError errors={[fieldState.error]} />
        </Field>
      )} />
      {TEXT_FIELDS.map(({ name, rows }) => (
        <Controller key={name} control={form.control} name={name} render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={name}>{t(`daily_challenges.competitions.form.${name}`)}</FieldLabel>
            <Textarea id={name} rows={rows} {...field} placeholder={t(`daily_challenges.competitions.form.${name}_placeholder`)} aria-invalid={fieldState.invalid} />
            <FieldError errors={[fieldState.error]} />
          </Field>
        )} />
      ))}
    </FieldSet>
  );
}

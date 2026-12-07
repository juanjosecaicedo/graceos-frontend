"use client";

import { Controller, UseFormReturn } from "react-hook-form";
import ChurchField from "@/components/forms/ChurchField";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useTranslation } from "@/context/i18n-context";
import { CompetitionFormValues } from "../../validations/competition";

/** Name, church, period and prize of a competition. */
export function CompetitionBasicFields({ form, isEdit }: { form: UseFormReturn<CompetitionFormValues>; isEdit: boolean }) {
  const { t } = useTranslation();

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Controller control={form.control} name="name" render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid} className="md:col-span-2">
          <FieldLabel htmlFor="name">{`${t("daily_challenges.competitions.form.name")} *`}</FieldLabel>
          <Input id="name" {...field} placeholder={t("daily_challenges.competitions.form.name_placeholder")} aria-invalid={fieldState.invalid} />
          <FieldError errors={[fieldState.error]} />
        </Field>
      )} />
      <ChurchField
        form={form} name="church_id" disabled={isEdit}
        label={`${t("daily_challenges.competitions.form.church")} *`}
        placeholder={t("daily_challenges.competitions.form.church_placeholder")}
      />
      <span className="hidden md:block" />
      {(["starts_on", "ends_on"] as const).map((name) => (
        <Controller key={name} control={form.control} name={name} render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={name}>{`${t(`daily_challenges.competitions.form.${name}`)} *`}</FieldLabel>
            <Input id={name} type="date" {...field} aria-invalid={fieldState.invalid} />
            <FieldError errors={[fieldState.error]} />
          </Field>
        )} />
      ))}
      <Controller control={form.control} name="prize" render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid} className="md:col-span-2">
          <FieldLabel htmlFor="prize">{t("daily_challenges.competitions.form.prize")}</FieldLabel>
          <Textarea id="prize" rows={2} {...field} placeholder={t("daily_challenges.competitions.form.prize_placeholder")} />
          <FieldError errors={[fieldState.error]} />
        </Field>
      )} />
    </div>
  );
}

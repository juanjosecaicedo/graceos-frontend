"use client";

import { Controller, UseFormReturn, useWatch } from "react-hook-form";
import { Field, FieldDescription, FieldError, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useTranslation } from "@/context/i18n-context";
import { CompetitionFormValues } from "../../validations/competition";
import { CompetitionScoringField } from "./competition-scoring-field";

/** Competition days and, with representatives, how many questions each round has. */
export function CompetitionScheduleFields({ form }: { form: UseFormReturn<CompetitionFormValues> }) {
  const { t } = useTranslation();
  const reps = useWatch({ control: form.control, name: "has_representatives" });

  return (
    <FieldSet>
      <FieldLegend>{t("daily_challenges.competitions.form.schedule_legend")}</FieldLegend>
      <div className="grid gap-4 sm:grid-cols-3">
        {(["starts_on", "ends_on"] as const).map((name) => (
          <Controller key={name} control={form.control} name={name} render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={name}>{`${t(`daily_challenges.competitions.form.${name}`)} *`}</FieldLabel>
              <Input id={name} type="date" {...field} aria-invalid={fieldState.invalid} />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )} />
        ))}
        {reps && (
          <Controller control={form.control} name="questions_per_day" render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="questions_per_day">{t("daily_challenges.competitions.form.questions_per_day")}</FieldLabel>
              <Input
                id="questions_per_day" type="number" min={1} max={10}
                value={field.value} onChange={(e) => field.onChange(Number(e.target.value))} aria-invalid={fieldState.invalid}
              />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )} />
        )}
      </div>
      {reps
        ? <FieldDescription className="rounded-lg bg-muted p-3">{t("daily_challenges.competitions.form.reps_scoring_note")}</FieldDescription>
        : <CompetitionScoringField form={form} />}
    </FieldSet>
  );
}

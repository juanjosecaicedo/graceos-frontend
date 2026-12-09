"use client";

import { Controller, UseFormReturn, useWatch } from "react-hook-form";
import { Field, FieldDescription, FieldError, FieldLabel, FieldSet } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useTranslation } from "@/context/i18n-context";
import { CompetitionFormValues } from "../../validations/competition";
import { CompetitionSeatsStepper } from "./competition-seats-stepper";

const STAGE_DATES = ["applications_start_on", "applications_end_on", "voting_start_on", "voting_end_on"] as const;
const RULES = ["own_group", "fewer_than_seats", "tie"] as const;

/** Representatives elected by vote: seats per group and the application and voting windows. */
export function CompetitionRepresentativesFields({ form, locked }: { form: UseFormReturn<CompetitionFormValues>; locked: boolean }) {
  const { t } = useTranslation();
  const [enabled, scope, seats] = useWatch({ control: form.control, name: ["has_representatives", "scope", "seats"] });
  const group = t(`daily_challenges.competitions.unit.${scope}`);

  return (
    <FieldSet className="rounded-xl border p-4">
      <Controller control={form.control} name="has_representatives" render={({ field }) => (
        <Field orientation="horizontal">
          <div className="flex flex-1 flex-col gap-0.5">
            <FieldLabel htmlFor="has_representatives">{t("daily_challenges.competitions.form.representatives")}</FieldLabel>
            <FieldDescription>{t("daily_challenges.competitions.form.representatives_hint")}</FieldDescription>
          </div>
          <Switch id="has_representatives" checked={field.value} onCheckedChange={field.onChange} disabled={locked} />
        </Field>
      )} />

      {enabled && (
        <>
          <Controller control={form.control} name="seats" render={({ field }) => (
            <Field>
              <FieldLabel>{t("daily_challenges.competitions.form.seats", { group })}</FieldLabel>
              <CompetitionSeatsStepper value={field.value} onChange={field.onChange} disabled={locked} />
              <FieldDescription>{t("daily_challenges.competitions.form.seats_hint", { count: seats })}</FieldDescription>
            </Field>
          )} />
          <div className="grid gap-4 sm:grid-cols-2">
            {STAGE_DATES.map((name) => (
              <Controller key={name} control={form.control} name={name} render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={name}>{`${t(`daily_challenges.competitions.form.${name}`)} *`}</FieldLabel>
                  <Input id={name} type="date" {...field} aria-invalid={fieldState.invalid} />
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )} />
            ))}
          </div>
          <ul className="flex list-disc flex-col gap-1 pl-5 text-sm text-muted-foreground">
            {RULES.map((rule) => <li key={rule}>{t(`daily_challenges.competitions.form.rule_${rule}`, { group })}</li>)}
          </ul>
        </>
      )}
    </FieldSet>
  );
}

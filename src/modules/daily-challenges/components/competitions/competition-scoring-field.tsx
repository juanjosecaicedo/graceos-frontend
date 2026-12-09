"use client";

import { Controller, UseFormReturn } from "react-hook-form";
import { Field, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useTranslation } from "@/context/i18n-context";
import { CompetitionFormValues } from "../../validations/competition";

/** Without representatives: the group score is the average or the total of the daily challenge points. */
export function CompetitionScoringField({ form }: { form: UseFormReturn<CompetitionFormValues> }) {
  const { t } = useTranslation();

  return (
    <Controller control={form.control} name="scoring" render={({ field }) => (
      <FieldSet>
        <FieldLegend variant="label">{t("daily_challenges.competitions.form.scoring_legend")}</FieldLegend>
        <RadioGroup value={field.value} onValueChange={field.onChange} className="grid gap-3 sm:grid-cols-2">
          {(["average", "total"] as const).map((mode) => (
            <Field key={mode} orientation="horizontal" className="rounded-lg border p-3 has-data-[state=checked]:border-primary has-data-[state=checked]:bg-primary/5">
              <RadioGroupItem value={mode} id={`scoring-${mode}`} />
              <FieldLabel htmlFor={`scoring-${mode}`} className="flex flex-col items-start gap-0.5 font-normal">
                <span className="font-medium">{t(`daily_challenges.competitions.form.scoring_${mode}`)}</span>
                <span className="text-muted-foreground">{t(`daily_challenges.competitions.scoring_hint.${mode}`)}</span>
              </FieldLabel>
            </Field>
          ))}
        </RadioGroup>
      </FieldSet>
    )} />
  );
}

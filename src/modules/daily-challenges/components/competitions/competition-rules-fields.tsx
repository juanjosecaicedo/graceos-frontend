"use client";

import { Controller, UseFormReturn } from "react-hook-form";
import { Field, FieldDescription, FieldError, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { useTranslation } from "@/context/i18n-context";
import { CompetitionFormValues } from "../../validations/competition";

/** How the score is computed, the group-streak quorum and the push notice. */
export function CompetitionRulesFields({ form }: { form: UseFormReturn<CompetitionFormValues> }) {
  const { t } = useTranslation();

  return (
    <>
      <Controller control={form.control} name="scoring" render={({ field }) => (
        <FieldSet>
          <FieldLegend>{t("daily_challenges.competitions.form.scoring_legend")}</FieldLegend>
          <RadioGroup value={field.value} onValueChange={field.onChange}>
            {(["average", "total"] as const).map((mode) => (
              <Field key={mode} orientation="horizontal" className="rounded-lg border p-3">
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

      <Controller control={form.control} name="quorum_percent" render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor="quorum_percent">{t("daily_challenges.competitions.form.quorum")}</FieldLabel>
          <Input
            id="quorum_percent" type="number" min={1} max={100} className="w-28"
            value={field.value} onChange={(e) => field.onChange(Number(e.target.value))}
            aria-invalid={fieldState.invalid}
          />
          <FieldDescription>{t("daily_challenges.competitions.form.quorum_hint")}</FieldDescription>
          <FieldError errors={[fieldState.error]} />
        </Field>
      )} />

      <Controller control={form.control} name="notify_members" render={({ field }) => (
        <Field orientation="horizontal" className="rounded-lg border p-3">
          <div className="flex flex-1 flex-col gap-0.5">
            <FieldLabel htmlFor="notify_members">{t("daily_challenges.competitions.form.notify")}</FieldLabel>
            <FieldDescription>{t("daily_challenges.competitions.form.notify_hint")}</FieldDescription>
          </div>
          <Switch id="notify_members" checked={field.value} onCheckedChange={field.onChange} />
        </Field>
      )} />
    </>
  );
}

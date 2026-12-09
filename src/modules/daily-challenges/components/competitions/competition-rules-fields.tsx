"use client";

import { Controller, UseFormReturn, useWatch } from "react-hook-form";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useTranslation } from "@/context/i18n-context";
import { CompetitionFormValues } from "../../validations/competition";

/** Group-streak quorum (cells without representatives) and the notice on publishing. */
export function CompetitionRulesFields({ form }: { form: UseFormReturn<CompetitionFormValues> }) {
  const { t } = useTranslation();
  const [scope, reps, notify] = useWatch({ control: form.control, name: ["scope", "has_representatives", "notify_members"] });

  return (
    <>
      {scope === "cells" && !reps && (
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
      )}

      <Controller control={form.control} name="notify_members" render={({ field }) => (
        <Field orientation="horizontal" className="rounded-lg border p-3">
          <div className="flex flex-1 flex-col gap-0.5">
            <FieldLabel htmlFor="notify_members">{t("daily_challenges.competitions.form.notify")}</FieldLabel>
            <FieldDescription>
              {t(`daily_challenges.competitions.form.${notify ? (reps ? "notify_hint_reps" : "notify_hint") : "notify_off"}`)}
            </FieldDescription>
          </div>
          <Switch id="notify_members" checked={field.value} onCheckedChange={field.onChange} />
        </Field>
      )} />
    </>
  );
}

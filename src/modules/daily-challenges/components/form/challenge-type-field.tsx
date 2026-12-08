"use client";

import { Controller, UseFormReturn } from "react-hook-form";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { useTranslation } from "@/context/i18n-context";
import { DailyChallengeFormValues } from "../../validations";

interface Props {
  form: UseFormReturn<DailyChallengeFormValues>;
  locked: boolean;
}

/** Multiple choice or complete the passage. Fixed once members have answered. */
export function ChallengeTypeField({ form, locked }: Props) {
  const { t } = useTranslation();

  return (
    <Controller control={form.control} name="type" render={({ field }) => (
      <Field>
        <FieldLabel>{t("daily_challenges.form.type_label")}</FieldLabel>
        <ToggleGroup
          type="single" variant="outline" className="w-full sm:w-fit"
          value={field.value} disabled={locked}
          onValueChange={(v) => v && field.onChange(v)}
          aria-label={t("daily_challenges.form.type_label")}
        >
          <ToggleGroupItem value="choice" className="flex-1 px-4">{t("daily_challenges.type.choice")}</ToggleGroupItem>
          <ToggleGroupItem value="passage" className="flex-1 px-4">{t("daily_challenges.type.passage")}</ToggleGroupItem>
        </ToggleGroup>
        <FieldDescription>
          {locked ? t("daily_challenges.form.type_locked") : t(`daily_challenges.form.type_hint_${field.value}`)}
        </FieldDescription>
      </Field>
    )} />
  );
}

"use client";

import { Controller, UseFormReturn, useWatch } from "react-hook-form";
import ChurchField from "@/components/forms/ChurchField";
import { Field, FieldDescription, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useTranslation } from "@/context/i18n-context";
import { CompetitionFormValues } from "../../validations/competition";
import { CompetitionChurchesField } from "./competition-churches-field";
import { CompetitionGroupsField } from "./competition-groups-field";

interface Props {
  form: UseFormReturn<CompetitionFormValues>;
  isSystem: boolean;
  /** Who competes can't change once members applied. */
  locked: boolean;
}

/** Who competes: the cells of one church, or several churches of the network. */
export function CompetitionScopeFields({ form, isSystem, locked }: Props) {
  const { t } = useTranslation();
  const scope = useWatch({ control: form.control, name: "scope" });

  return (
    <FieldSet>
      <FieldLegend>{t("daily_challenges.competitions.form.scope_legend")}</FieldLegend>
      <Controller control={form.control} name="scope" render={({ field }) => (
        <RadioGroup value={field.value} onValueChange={field.onChange} className="grid gap-3 sm:grid-cols-2" disabled={locked}>
          {(["cells", "churches"] as const).map((value) => (
            <Field
              key={value} orientation="horizontal"
              data-disabled={value === "churches" && !isSystem}
              className="rounded-lg border p-3.5 has-data-[state=checked]:border-primary has-data-[state=checked]:bg-primary/5"
            >
              <RadioGroupItem value={value} id={`scope-${value}`} disabled={locked || (value === "churches" && !isSystem)} />
              <FieldLabel htmlFor={`scope-${value}`} className="flex flex-col items-start gap-0.5 font-normal">
                <span className="font-medium">{t(`daily_challenges.competitions.scope.${value}`)}</span>
                <span className="text-muted-foreground">{t(`daily_challenges.competitions.form.scope_${value}_hint`)}</span>
              </FieldLabel>
            </Field>
          ))}
        </RadioGroup>
      )} />
      {locked && <FieldDescription>{t("daily_challenges.competitions.form.scope_locked")}</FieldDescription>}

      {scope === "churches" ? (
        <CompetitionChurchesField form={form} disabled={locked} />
      ) : (
        <>
          <ChurchField
            form={form} name="church_id" disabled={locked}
            label={`${t("daily_challenges.competitions.form.church")} *`}
            placeholder={t("daily_challenges.competitions.form.church_placeholder")}
          />
          <CompetitionGroupsField form={form} />
        </>
      )}
    </FieldSet>
  );
}

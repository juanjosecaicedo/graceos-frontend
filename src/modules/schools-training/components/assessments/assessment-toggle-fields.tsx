"use client";

import { Controller, UseFormReturn } from "react-hook-form";
import { Switch } from "@/components/ui/switch";
import { Field, FieldContent, FieldDescription, FieldLabel } from "@/components/ui/field";
import { useTranslation } from "@/context/i18n-context";
import { AssessmentFormValues } from "../../validations/assessment";

type ToggleName = "is_published" | "is_required" | "shuffle_questions" | "shuffle_options";
const TOGGLES: ToggleName[] = ["is_published", "is_required", "shuffle_questions", "shuffle_options"];

/** Publication, whether it counts for the certificate, and shuffling. */
export function AssessmentToggleFields({ form }: { form: UseFormReturn<AssessmentFormValues> }) {
  const { t } = useTranslation();

  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
      {TOGGLES.map((name) => (
        <Controller key={name} control={form.control} name={name} render={({ field }) => (
          <Field orientation="horizontal" className="rounded-lg border p-3">
            <FieldContent>
              <FieldLabel htmlFor={name}>{t(`schools.assessments.form.${name}`)}</FieldLabel>
              <FieldDescription>{t(`schools.assessments.form.${name}_hint`)}</FieldDescription>
            </FieldContent>
            <Switch id={name} checked={field.value} onCheckedChange={field.onChange} />
          </Field>
        )} />
      ))}
    </div>
  );
}

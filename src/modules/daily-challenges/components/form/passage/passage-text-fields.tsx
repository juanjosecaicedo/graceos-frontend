"use client";

import { Controller, UseFormReturn } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { useTranslation } from "@/context/i18n-context";
import { DailyChallengeFormValues } from "../../../validations";
import { bareWord, splitPassage } from "./passage-words";

interface Props {
  form: UseFormReturn<DailyChallengeFormValues>;
  locked: boolean;
}

/** The passage and its Bible version. Editing the text drops hidden words it no longer has. */
export function PassageTextFields({ form, locked }: Props) {
  const { t } = useTranslation();

  const changeText = (text: string, onChange: (v: string) => void) => {
    onChange(text);
    const words = splitPassage(text);
    const blanks = form.getValues("passage_blanks").filter((i) => i < words.length && bareWord(words[i]) !== "");
    form.setValue("passage_blanks", blanks, { shouldValidate: form.formState.isSubmitted });
  };

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
      <Controller control={form.control} name="passage_text" render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid} className="md:col-span-3">
          <FieldLabel htmlFor="passage_text">{t("daily_challenges.form.passage_text_label")} *</FieldLabel>
          <Textarea
            id="passage_text" rows={4} disabled={locked} aria-invalid={fieldState.invalid}
            value={field.value} onBlur={field.onBlur}
            onChange={(e) => changeText(e.target.value, field.onChange)}
          />
          <FieldDescription>
            {locked ? t("daily_challenges.form.passage_locked") : t("daily_challenges.form.passage_text_hint")}
          </FieldDescription>
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )} />

      <Controller control={form.control} name="passage_version" render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor="passage_version">{t("daily_challenges.form.passage_version_label")}</FieldLabel>
          <Input id="passage_version" placeholder="Reina-Valera 1909" {...field} />
          <FieldDescription>{t("daily_challenges.form.passage_version_hint")}</FieldDescription>
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )} />
    </div>
  );
}

"use client";

import { Controller, UseFormReturn } from "react-hook-form";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useTranslation } from "@/context/i18n-context";
import { normalizeWord } from "../../validations";

type HiddenShape = { hidden_message: string; hidden_reference: string };

/** The phrase the leftover letters spell, and where it comes from. */
export function LevelHiddenFields({ form, freeCells }: { form: UseFormReturn<HiddenShape>; freeCells?: number }) {
  const { t } = useTranslation();

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Controller control={form.control} name="hidden_message" render={({ field }) => (
        <Field>
          <FieldLabel htmlFor="hidden_message">{t("word_search.form.hidden_label")}</FieldLabel>
          <Input id="hidden_message" {...field} placeholder={t("word_search.form.hidden_placeholder")} />
          <FieldDescription>
            {freeCells === undefined
              ? t("word_search.form.hidden_hint")
              : t("word_search.form.hidden_count", { letters: normalizeWord(field.value).length, free: freeCells })}
          </FieldDescription>
        </Field>
      )} />
      <Controller control={form.control} name="hidden_reference" render={({ field }) => (
        <Field>
          <FieldLabel htmlFor="hidden_reference">{t("word_search.form.hidden_reference_label")}</FieldLabel>
          <Input id="hidden_reference" {...field} placeholder={t("word_search.form.reference_placeholder")} />
        </Field>
      )} />
    </div>
  );
}

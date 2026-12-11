"use client";

import { Control, Controller } from "react-hook-form";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useTranslation } from "@/context/i18n-context";
import { WorldAiFormValues } from "../../validations";

const OPTIONS = ["auto", "easy", "medium", "hard", "expert"] as const;

/** Difficulty of the world's levels: by the curve, or one for all of them. */
export function WorldAiDifficultyField({ control }: { control: Control<WorldAiFormValues> }) {
  const { t } = useTranslation();

  return (
    <Controller control={control} name="difficulty" render={({ field }) => (
      <Field>
        <FieldLabel>{t("word_search.ai.difficulty_label")}</FieldLabel>
        <Select value={field.value} onValueChange={field.onChange}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            {OPTIONS.map((o) => (
              <SelectItem key={o} value={o}>
                {o === "auto" ? t("word_search.ai.difficulty_auto") : t(`word_search.difficulty.${o}`)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <FieldDescription>
          {field.value === "auto" ? t("word_search.ai.count_hint") : t("word_search.ai.difficulty_fixed")}
        </FieldDescription>
      </Field>
    )} />
  );
}

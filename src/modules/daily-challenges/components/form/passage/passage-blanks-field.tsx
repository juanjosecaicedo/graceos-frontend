"use client";

import { Controller, UseFormReturn, useWatch } from "react-hook-form";
import { SparklesIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { useTranslation } from "@/context/i18n-context";
import { cn } from "cn";
import { DailyChallengeFormValues, MAX_PASSAGE_BLANKS } from "../../../validations";
import { RECOMMENDED_BLANKS, bareWord, isMinorWord, splitPassage, suggestBlanks } from "./passage-words";

interface Props {
  form: UseFormReturn<DailyChallengeFormValues>;
  locked: boolean;
}

/** Each word of the passage as a button: pressed words are hidden for the member. */
export function PassageBlanksField({ form, locked }: Props) {
  const { t } = useTranslation();
  const [text, difficulty] = useWatch({ control: form.control, name: ["passage_text", "difficulty"] });
  const words = splitPassage(text ?? "");
  const [min, max] = RECOMMENDED_BLANKS[difficulty];

  return (
    <Controller control={form.control} name="passage_blanks" render={({ field, fieldState }) => {
      const hidden = new Set(field.value);
      const toggle = (index: number) =>
        field.onChange(hidden.has(index) ? field.value.filter((i) => i !== index) : [...field.value, index].sort((a, b) => a - b));
      const inRange = field.value.length >= min && field.value.length <= max;

      return (
        <Field data-invalid={fieldState.invalid}>
          <div className="flex flex-wrap items-center gap-2">
            <FieldLabel className="flex-1">{t("daily_challenges.form.blanks_label")} *</FieldLabel>
            <Button
              type="button" variant="outline" size="sm" disabled={locked || words.length === 0}
              onClick={() => field.onChange(suggestBlanks(words, difficulty))}
            >
              <SparklesIcon className="size-4" aria-hidden />{t("daily_challenges.form.blanks_suggest")}
            </Button>
            <Button type="button" variant="outline" size="sm" disabled={locked || field.value.length === 0} onClick={() => field.onChange([])}>
              {t("daily_challenges.form.blanks_clear")}
            </Button>
          </div>
          {words.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t("daily_challenges.form.blanks_empty")}</p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {words.map((word, index) => {
                const on = hidden.has(index);
                const canHide = bareWord(word) !== "";
                return (
                  <button
                    key={`${index}-${word}`} type="button" aria-pressed={on}
                    disabled={locked || !canHide || (!on && field.value.length >= MAX_PASSAGE_BLANKS)}
                    onClick={() => toggle(index)}
                    className={cn(
                      "h-8 rounded-md border px-2.5 text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-60",
                      on ? "border-primary bg-primary font-semibold text-primary-foreground" : "bg-background hover:bg-muted",
                      !on && isMinorWord(word) && "text-muted-foreground",
                    )}
                  >
                    {word}
                  </button>
                );
              })}
            </div>
          )}
          <FieldDescription className={cn(!inRange && field.value.length > 0 && "text-amber-700 dark:text-amber-500")}>
            {t("daily_challenges.form.blanks_count", {
              count: field.value.length, min, max, difficulty: t(`daily_challenges.difficulty.${difficulty}`),
            })}
          </FieldDescription>
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      );
    }} />
  );
}

"use client";

import { KeyboardEvent, useState } from "react";
import { Controller, UseFormReturn, useWatch } from "react-hook-form";
import { XIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { useTranslation } from "@/context/i18n-context";
import { DailyChallengeFormValues } from "../../../validations";

/** Extra words mixed with the right ones in the word bank, on medium difficulty. */
export function PassageDistractorsField({ form }: { form: UseFormReturn<DailyChallengeFormValues> }) {
  const { t } = useTranslation();
  const [draft, setDraft] = useState("");
  const difficulty = useWatch({ control: form.control, name: "difficulty" });

  return (
    <Controller control={form.control} name="passage_distractors" render={({ field, fieldState }) => {
      const add = (e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key !== "Enter") return;
        e.preventDefault();
        const word = draft.trim();
        if (word && !field.value.includes(word)) field.onChange([...field.value, word]);
        setDraft("");
      };

      return (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor="passage_distractor">{t("daily_challenges.form.distractors_label")}</FieldLabel>
          <div className="flex flex-wrap items-center gap-1.5">
            {field.value.map((word) => (
              <span key={word} className="inline-flex h-8 items-center gap-1 rounded-full border pl-3 pr-1 text-sm font-medium">
                {word}
                <button
                  type="button" className="flex size-6 items-center justify-center rounded-full text-muted-foreground hover:bg-muted"
                  aria-label={t("daily_challenges.form.distractors_remove", { word })}
                  onClick={() => field.onChange(field.value.filter((w) => w !== word))}
                >
                  <XIcon className="size-3.5" aria-hidden />
                </button>
              </span>
            ))}
            <Input
              id="passage_distractor" className="h-8 w-52 rounded-full" value={draft} maxLength={40}
              placeholder={t("daily_challenges.form.distractors_placeholder")}
              onChange={(e) => setDraft(e.target.value)} onKeyDown={add}
            />
          </div>
          <FieldDescription>
            {difficulty === "medium" ? t("daily_challenges.form.distractors_hint") : t("daily_challenges.form.distractors_unused")}
          </FieldDescription>
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      );
    }} />
  );
}

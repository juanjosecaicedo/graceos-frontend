"use client";

import { Plus } from "lucide-react";
import { useFieldArray, UseFormReturn } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { FieldDescription, FieldError, FieldLegend, FieldSet } from "@/components/ui/field";
import { useTranslation } from "@/context/i18n-context";
import { MAX_WORDS, WordFormValues } from "../../validations";
import { WordRow } from "./word-row";

export type WordsShape = { words: WordFormValues[] };

export const emptyWord = (): WordFormValues => ({
  display: "", reference: "", verse_text: "", pinned: false, row: null, col: null, direction: null,
});

interface Props {
  form: UseFormReturn<WordsShape>;
  allowPins?: boolean;
  maxLetters?: number;
}

/** The words of a level or theme, each with its verse; in levels a word can be pinned. */
export function WordsField({ form, allowPins = false, maxLetters }: Props) {
  const { t } = useTranslation();
  const { fields, append, remove } = useFieldArray({ control: form.control, name: "words" });
  const error = form.formState.errors.words;

  return (
    <FieldSet>
      <FieldLegend>{t("word_search.form.words_legend", { count: fields.length })}</FieldLegend>
      <FieldDescription>
        {t("word_search.form.words_hint", { max: maxLetters ?? 14 })}
      </FieldDescription>
      <div className="flex flex-col gap-3">
        {fields.map((field, index) => (
          <WordRow key={field.id} form={form} index={index} allowPins={allowPins} onRemove={() => remove(index)} />
        ))}
      </div>
      {error?.root && <FieldError errors={[error.root]} />}
      {error?.message && <FieldError errors={[{ message: error.message }]} />}
      <Button
        type="button" variant="outline" size="sm" className="self-start"
        disabled={fields.length >= MAX_WORDS} onClick={() => append(emptyWord())}
      >
        <Plus data-icon="inline-start" />
        {t("word_search.form.add_word")}
      </Button>
    </FieldSet>
  );
}

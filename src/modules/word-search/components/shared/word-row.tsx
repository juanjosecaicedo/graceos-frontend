"use client";

import { X } from "lucide-react";
import { Controller, UseFormReturn, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useTranslation } from "@/context/i18n-context";
import { normalizeWord } from "../../validations";
import { WordPinFields } from "./word-pin-fields";
import type { WordsShape } from "./words-field";

interface Props {
  form: UseFormReturn<WordsShape>;
  index: number;
  allowPins: boolean;
  onRemove: () => void;
}

export function WordRow({ form, index, allowPins, onRemove }: Props) {
  const { t } = useTranslation();
  const display = useWatch({ control: form.control, name: `words.${index}.display` }) ?? "";
  const letters = normalizeWord(display);

  return (
    <div className="grid gap-3 rounded-lg border p-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,2fr)_auto]">
      <Controller control={form.control} name={`words.${index}.display`} render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={`word-${index}`}>{t("word_search.form.word_label")}</FieldLabel>
          <Input id={`word-${index}`} {...field} aria-invalid={fieldState.invalid} />
          <span className="text-xs tracking-wider text-muted-foreground">
            {letters ? t("word_search.form.grid_letters", { letters, count: letters.length }) : " "}
          </span>
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )} />
      <Controller control={form.control} name={`words.${index}.reference`} render={({ field }) => (
        <Field>
          <FieldLabel htmlFor={`ref-${index}`}>{t("word_search.form.reference_label")}</FieldLabel>
          <Input id={`ref-${index}`} {...field} placeholder={t("word_search.form.reference_placeholder")} />
        </Field>
      )} />
      <Controller control={form.control} name={`words.${index}.verse_text`} render={({ field }) => (
        <Field>
          <FieldLabel htmlFor={`verse-${index}`}>{t("word_search.form.verse_label")}</FieldLabel>
          <Input id={`verse-${index}`} {...field} />
        </Field>
      )} />
      <Button
        type="button" variant="ghost" size="icon" className="self-start md:mt-6"
        aria-label={t("word_search.form.remove_word")} onClick={onRemove}
      >
        <X />
      </Button>
      {allowPins && <WordPinFields form={form} index={index} />}
    </div>
  );
}

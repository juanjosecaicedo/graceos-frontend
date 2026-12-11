"use client";

import { Controller, UseFormReturn } from "react-hook-form";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useTranslation } from "@/context/i18n-context";
import { WordSearchDifficulty } from "../../types";
import { DIFFICULTIES, LevelFormValues } from "../../validations";
import { GRID_SIZE } from "./level-form-mapper";

interface Props {
  form: UseFormReturn<LevelFormValues>;
  suggested?: WordSearchDifficulty;
  number?: number | null;
}

/** Theme, passage and difficulty of the level. */
export function LevelFields({ form, suggested, number }: Props) {
  const { t } = useTranslation();

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Controller control={form.control} name="title" render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor="title">{t("word_search.form.title_label")} *</FieldLabel>
          <Input id="title" {...field} aria-invalid={fieldState.invalid} placeholder={t("word_search.form.title_placeholder")} />
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )} />
      <Controller control={form.control} name="reference" render={({ field }) => (
        <Field>
          <FieldLabel htmlFor="reference">{t("word_search.form.passage_label")}</FieldLabel>
          <Input id="reference" {...field} placeholder={t("word_search.form.passage_placeholder")} />
        </Field>
      )} />
      <Controller control={form.control} name="difficulty" render={({ field }) => (
        <Field>
          <FieldLabel>{t("word_search.form.difficulty_label")}</FieldLabel>
          <Select value={field.value} onValueChange={field.onChange}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {DIFFICULTIES.map((d) => (
                <SelectItem key={d} value={d}>
                  {t(`word_search.difficulty.${d}`)} · {GRID_SIZE[d]}×{GRID_SIZE[d]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {suggested && number && (
            <FieldDescription>
              {t("word_search.form.difficulty_suggested", { number, difficulty: t(`word_search.difficulty.${suggested}`) })}
            </FieldDescription>
          )}
        </Field>
      )} />
    </div>
  );
}

"use client";

import { Controller, UseFormReturn, useWatch } from "react-hook-form";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useTranslation } from "@/context/i18n-context";
import { DIRECTIONS } from "../../validations";
import type { WordsShape } from "./words-field";

const toNumber = (value: string) => (value === "" ? null : Number(value));

/** Pin a word: the row and column of its first letter and its direction. */
export function WordPinFields({ form, index }: { form: UseFormReturn<WordsShape>; index: number }) {
  const { t } = useTranslation();
  const pinned = useWatch({ control: form.control, name: `words.${index}.pinned` });

  return (
    <div className="flex flex-wrap items-end gap-3 md:col-span-4">
      <Controller control={form.control} name={`words.${index}.pinned`} render={({ field }) => (
        <Field orientation="horizontal" className="w-auto">
          <Switch id={`pin-${index}`} checked={field.value} onCheckedChange={field.onChange} />
          <FieldLabel htmlFor={`pin-${index}`}>{t("word_search.form.pin_label")}</FieldLabel>
        </Field>
      )} />
      {pinned && (["row", "col"] as const).map((key) => (
        <Controller key={key} control={form.control} name={`words.${index}.${key}`} render={({ field }) => (
          <Field className="w-24">
            <FieldLabel htmlFor={`${key}-${index}`}>{t(`word_search.form.pin_${key}`)}</FieldLabel>
            <Input
              id={`${key}-${index}`} type="number" min={1} max={14}
              value={field.value === null ? "" : field.value + 1}
              onChange={(e) => { const v = toNumber(e.target.value); field.onChange(v === null ? null : v - 1); }}
            />
          </Field>
        )} />
      ))}
      {pinned && (
        <Controller control={form.control} name={`words.${index}.direction`} render={({ field }) => (
          <Field className="w-40">
            <FieldLabel>{t("word_search.form.pin_direction")}</FieldLabel>
            <Select value={field.value ?? ""} onValueChange={field.onChange}>
              <SelectTrigger><SelectValue placeholder={t("word_search.form.pin_direction")} /></SelectTrigger>
              <SelectContent>
                {DIRECTIONS.map((d) => <SelectItem key={d} value={d}>{t(`word_search.directions.${d}`)}</SelectItem>)}
              </SelectContent>
            </Select>
          </Field>
        )} />
      )}
    </div>
  );
}

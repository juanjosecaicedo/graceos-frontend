"use client";

import { Controller, useForm, UseFormReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Field, FieldDescription, FieldLabel, FieldSeparator } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import { useTranslation } from "@/context/i18n-context";
import { WordSearchThemeData, WordSearchThemeResource } from "../../types";
import { ThemeFormValues, createThemeSchema } from "../../validations";
import { toWordPayload, toWordValues } from "../level-form/level-form-mapper";
import { LevelHiddenFields } from "../level-form/level-hidden-fields";
import { WordsField, WordsShape, emptyWord } from "../shared/words-field";
import { ThemeTitleFields } from "./theme-title-fields";

interface Props {
  initialData?: WordSearchThemeResource;
  isPending: boolean;
  onCancel: () => void;
  onSubmit: (data: WordSearchThemeData) => Promise<void>;
}

const toValues = (theme?: WordSearchThemeResource): ThemeFormValues => ({
  title: theme?.attributes.title ?? "",
  reference: theme?.attributes.reference ?? "",
  hidden_message: theme?.attributes.hidden_message ?? "",
  hidden_reference: theme?.attributes.hidden_reference ?? "",
  is_active: theme?.attributes.is_active ?? true,
  words: theme ? toWordValues(theme.attributes.words, false) : Array.from({ length: 6 }, emptyWord),
});

/** A theme of the bank: words with verses and a hidden message, reused by automatic levels. */
export function ThemeForm({ initialData, isPending, onCancel, onSubmit }: Props) {
  const { t } = useTranslation();
  const form = useForm<ThemeFormValues>({ resolver: zodResolver(createThemeSchema(t)), defaultValues: toValues(initialData) });

  const submit = (v: ThemeFormValues) => onSubmit({
    title: v.title,
    reference: v.reference || null,
    hidden_message: v.hidden_message || null,
    hidden_reference: v.hidden_reference || null,
    is_active: v.is_active,
    words: toWordPayload(v.words),
  });

  return (
    <Card>
      <CardContent>
        <form onSubmit={form.handleSubmit(submit)} className="flex flex-col gap-6">
          <ThemeTitleFields form={form} />
          <WordsField form={form as unknown as UseFormReturn<WordsShape>} />
          <FieldSeparator />
          <LevelHiddenFields form={form as unknown as UseFormReturn<{ hidden_message: string; hidden_reference: string }>} />
          <Controller control={form.control} name="is_active" render={({ field }) => (
            <Field orientation="horizontal">
              <Switch id="is_active" checked={field.value} onCheckedChange={field.onChange} />
              <FieldLabel htmlFor="is_active">{t("word_search.form.active_label")}</FieldLabel>
              <FieldDescription>{t("word_search.form.active_hint")}</FieldDescription>
            </Field>
          )} />
          <div className="flex flex-wrap justify-end gap-2 border-t pt-4">
            <Button type="button" variant="outline" onClick={onCancel}>{t("common.cancel")}</Button>
            <Button type="submit" disabled={isPending}>{t("word_search.form.save_theme")}</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

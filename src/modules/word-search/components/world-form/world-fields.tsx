"use client";

import { Controller, UseFormReturn } from "react-hook-form";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useTranslation } from "@/context/i18n-context";
import { WorldFormValues } from "../../validations";
import { SuggestedStars } from "../shared/suggested-stars";

export function WorldFields({ form, suggestedStars }: { form: UseFormReturn<WorldFormValues>; suggestedStars?: number }) {
  const { t } = useTranslation();

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Controller control={form.control} name="title" render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor="world-title">{t("word_search.form.world_title_label")} *</FieldLabel>
          <Input id="world-title" {...field} aria-invalid={fieldState.invalid} placeholder={t("word_search.form.world_title_placeholder")} />
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )} />
      <Controller control={form.control} name="reference" render={({ field }) => (
        <Field>
          <FieldLabel htmlFor="world-reference">{t("word_search.form.passage_label")}</FieldLabel>
          <Input id="world-reference" {...field} placeholder={t("word_search.form.world_passage_placeholder")} />
        </Field>
      )} />
      <Controller control={form.control} name="description" render={({ field }) => (
        <Field className="md:col-span-2">
          <FieldLabel htmlFor="world-description">{t("word_search.form.description_label")}</FieldLabel>
          <Textarea id="world-description" rows={2} {...field} />
        </Field>
      )} />
      <Controller control={form.control} name="stars_required" render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor="world-stars">{t("word_search.form.stars_label")}</FieldLabel>
          <Input
            id="world-stars" type="number" min={0} value={field.value}
            onChange={(e) => field.onChange(e.target.value === "" ? 0 : Number(e.target.value))}
          />
          <FieldDescription>{t("word_search.form.stars_hint")}</FieldDescription>
          <SuggestedStars suggested={suggestedStars} current={field.value} onUse={field.onChange} />
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )} />
      <Controller control={form.control} name="status" render={({ field }) => (
        <Field>
          <FieldLabel>{t("word_search.form.status_label")}</FieldLabel>
          <Select value={field.value} onValueChange={field.onChange}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="draft">{t("word_search.status.draft")}</SelectItem>
              <SelectItem value="published">{t("word_search.status.published")}</SelectItem>
            </SelectContent>
          </Select>
          <FieldDescription>{t("word_search.form.status_hint")}</FieldDescription>
        </Field>
      )} />
    </div>
  );
}

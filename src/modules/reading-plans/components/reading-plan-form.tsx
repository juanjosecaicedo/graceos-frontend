"use client";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { useTranslation } from "@/context/i18n-context";
import { CreateReadingPlanData, ReadingPlanResource } from "../types";
import { ReadingPlanFormValues, createReadingPlanSchema } from "../validations";

const CATEGORIES = ["devotional", "bible_book", "topical", "new_believer"] as const;

export function ReadingPlanForm({ initialData, isPending, onCancel, onSubmit }: {
  initialData?: ReadingPlanResource; isPending: boolean; onCancel: () => void; onSubmit: (d: CreateReadingPlanData) => Promise<void>;
}) {
  const { t } = useTranslation();
  const a = initialData?.attributes;
  const form = useForm<ReadingPlanFormValues>({
    resolver: zodResolver(createReadingPlanSchema(t)),
    defaultValues: {
      title: a?.title ?? "", description: a?.description ?? "",
      duration_days: a?.duration_days ?? 7, category: a?.category ?? "devotional",
      is_published: a?.is_published ?? false,
    },
  });

  return (
    <form onSubmit={form.handleSubmit((v) => onSubmit(v))} className="space-y-5">
      <FieldGroup className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Controller control={form.control} name="title" render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid} className="md:col-span-2">
            <FieldLabel>{t("reading_plans.form.title_label")} *</FieldLabel>
            <Input {...field} placeholder={t("reading_plans.form.title_placeholder")} />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )} />
        <Controller control={form.control} name="category" render={({ field }) => (
          <Field><FieldLabel>{t("reading_plans.form.category_label")}</FieldLabel>
            <Select value={field.value} onValueChange={field.onChange}><SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{CATEGORIES.map((c) => <SelectItem key={c} value={c}>{t(`reading_plans.categories.${c}`)}</SelectItem>)}</SelectContent>
            </Select>
          </Field>
        )} />
        <Controller control={form.control} name="duration_days" render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}><FieldLabel>{t("reading_plans.form.duration_label")} *</FieldLabel>
            <Input type="number" min={1} value={field.value} onChange={(e) => field.onChange(Number(e.target.value))} />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )} />
        <Controller control={form.control} name="description" render={({ field }) => (
          <Field className="md:col-span-2"><FieldLabel>{t("reading_plans.form.description_label")}</FieldLabel><Textarea {...field} rows={3} /></Field>
        )} />
        <Controller control={form.control} name="is_published" render={({ field }) => (
          <Field className="flex flex-row items-center justify-between rounded-lg border p-3 md:col-span-2">
            <FieldLabel htmlFor={field.name}>{t("reading_plans.form.is_published_label")}</FieldLabel>
            <Switch id={field.name} checked={field.value} onCheckedChange={field.onChange} />
          </Field>
        )} />
      </FieldGroup>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>{t("common.cancel")}</Button>
        <Button type="submit" disabled={isPending}>{initialData ? t("reading_plans.form.submit_update") : t("reading_plans.form.submit_create")}</Button>
      </div>
    </form>
  );
}

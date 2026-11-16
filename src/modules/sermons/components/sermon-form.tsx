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
import { useSermonSeries } from "../hooks/useSermons";
import { CreateSermonData, SermonResource } from "../types";
import { SermonFormValues, createSermonSchema } from "../validations";

type TextName = "speaker_name" | "scripture_reference" | "video_url" | "audio_url" | "study_guide_url";
const TEXT_FIELDS: TextName[] = ["speaker_name", "scripture_reference", "video_url", "audio_url", "study_guide_url"];

export function SermonForm({ initialData, isPending, onCancel, onSubmit }: {
  initialData?: SermonResource; isPending: boolean; onCancel: () => void; onSubmit: (d: CreateSermonData) => Promise<void>;
}) {
  const { t } = useTranslation();
  const { data: series } = useSermonSeries();
  const a = initialData?.attributes;
  const form = useForm<SermonFormValues>({
    resolver: zodResolver(createSermonSchema(t)),
    defaultValues: {
      title: a?.title ?? "", speaker_name: a?.speaker_name ?? "", preached_at: a?.preached_at?.slice(0, 10) ?? new Date().toISOString().slice(0, 10),
      sermon_series_id: a?.sermon_series_id ?? undefined, scripture_reference: a?.scripture_reference ?? "", description: a?.description ?? "",
      video_url: a?.video_url ?? "", audio_url: a?.audio_url ?? "", study_guide_url: a?.study_guide_url ?? "",
      duration_minutes: a?.duration_minutes ?? undefined, is_published: a?.is_published ?? false,
    },
  });

  return (
    <form onSubmit={form.handleSubmit((v) => onSubmit(v))} className="space-y-5">
      <FieldGroup className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Controller control={form.control} name="title" render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid} className="md:col-span-2"><FieldLabel>{t("sermons.form.title_label")} *</FieldLabel><Input {...field} />{fieldState.invalid && <FieldError errors={[fieldState.error]} />}</Field>
        )} />
        {TEXT_FIELDS.map((name) => (
          <Controller key={name} control={form.control} name={name} render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}><FieldLabel>{t(`sermons.form.${name}_label`)}</FieldLabel><Input {...field} value={field.value ?? ""} />{fieldState.invalid && <FieldError errors={[fieldState.error]} />}</Field>
          )} />
        ))}
        <Controller control={form.control} name="preached_at" render={({ field }) => (
          <Field><FieldLabel>{t("sermons.form.preached_at_label")} *</FieldLabel><Input type="date" {...field} /></Field>
        )} />
        <Controller control={form.control} name="duration_minutes" render={({ field }) => (
          <Field><FieldLabel>{t("sermons.form.duration_label")}</FieldLabel><Input type="number" min={1} value={field.value ?? ""} onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : undefined)} /></Field>
        )} />
        <Controller control={form.control} name="sermon_series_id" render={({ field }) => (
          <Field><FieldLabel>{t("sermons.form.series_label")}</FieldLabel>
            <Select value={field.value ? String(field.value) : ""} onValueChange={(v) => field.onChange(v ? Number(v) : undefined)}>
              <SelectTrigger><SelectValue placeholder={t("sermons.form.series_placeholder")} /></SelectTrigger>
              <SelectContent>{(series?.data ?? []).map((s) => <SelectItem key={s.id} value={String(s.id)}>{s.attributes.title}</SelectItem>)}</SelectContent>
            </Select>
          </Field>
        )} />
        <Controller control={form.control} name="description" render={({ field }) => (
          <Field className="md:col-span-2"><FieldLabel>{t("sermons.form.description_label")}</FieldLabel><Textarea {...field} rows={3} /></Field>
        )} />
        <Controller control={form.control} name="is_published" render={({ field }) => (
          <Field className="flex flex-row items-center justify-between rounded-lg border p-3 md:col-span-2">
            <FieldLabel htmlFor={field.name}>{t("sermons.form.is_published_label")}</FieldLabel>
            <Switch id={field.name} checked={field.value} onCheckedChange={field.onChange} />
          </Field>
        )} />
      </FieldGroup>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>{t("common.cancel")}</Button>
        <Button type="submit" disabled={isPending}>{initialData ? t("sermons.form.submit_update") : t("sermons.form.submit_create")}</Button>
      </div>
    </form>
  );
}

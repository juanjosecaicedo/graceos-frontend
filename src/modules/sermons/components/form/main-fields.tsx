"use client";

import { useId } from "react";
import { useWatch, type UseFormReturn } from "react-hook-form";
import { useTranslation } from "@/context/i18n-context";
import { useRecentSpeakers } from "../../hooks/useSermons";
import type { SermonFormInput, SermonFormValues } from "../../validations";
import { SeriesField } from "./series-field";
import { TextField } from "./text-field";

export function MainFields({ form }: { form: UseFormReturn<SermonFormInput, unknown, SermonFormValues> }) {
  const { t } = useTranslation();
  const speakersId = useId();
  const { control } = form;
  const { data: speakers = [] } = useRecentSpeakers(useWatch({ control, name: "church_id" }));

  return (
    <section className="flex flex-col gap-5">
      <TextField control={control} name="title" label={t("sermons.form.title_label")} />
      <div className="grid items-start gap-x-4 gap-y-5 sm:grid-cols-2">
        <TextField control={control} name="speaker_name" label={t("sermons.form.speaker_label")} list={speakersId} autoComplete="off" />
        <TextField control={control} name="preached_at" type="date" label={t("sermons.form.date_label")} />
        <TextField control={control} name="scripture_reference" isOptional label={t("sermons.form.scripture_label")} placeholder={t("sermons.form.scripture_placeholder")} />
        <SeriesField form={form} />
      </div>
      <datalist id={speakersId}>{speakers.map((name) => <option key={name} value={name} />)}</datalist>
      <TextField control={control} name="description" isOptional rows={3} label={t("sermons.form.description_label")} />
    </section>
  );
}

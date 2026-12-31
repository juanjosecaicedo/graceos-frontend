"use client";

import type { UseFormReturn } from "react-hook-form";
import { useTranslation } from "@/context/i18n-context";
import type { SermonFormInput, SermonFormValues } from "../../validations";
import { TextField } from "./text-field";

export function ResourceFields({ form: { control } }: { form: UseFormReturn<SermonFormInput, unknown, SermonFormValues> }) {
  const { t } = useTranslation();

  return (
    <section className="flex flex-col gap-5 border-t pt-6">
      <div>
        <h2 className="text-lg font-semibold">{t("sermons.form.resources_title")}</h2>
        <p className="text-muted-foreground">{t("sermons.form.resources_help")}</p>
      </div>
      <TextField control={control} name="video_url" inputMode="url" label={t("sermons.form.video_label")} placeholder={t("sermons.form.video_placeholder")} />
      <div className="grid items-start gap-x-4 gap-y-5 sm:grid-cols-2">
        <TextField control={control} name="audio_url" inputMode="url" label={t("sermons.form.audio_label")} />
        <TextField control={control} name="study_guide_url" inputMode="url" label={t("sermons.form.study_guide_label")} />
        <TextField control={control} name="duration_minutes" inputMode="numeric" label={t("sermons.form.duration_label")} />
      </div>
    </section>
  );
}

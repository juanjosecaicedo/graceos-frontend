"use client";

import { useId } from "react";
import { useWatch, type UseFormReturn } from "react-hook-form";
import { Field, FieldLabel } from "@/components/ui/field";
import { useTranslation } from "@/context/i18n-context";
import type { SermonFormInput, SermonFormValues } from "../../validations";
import { SeriesPicker } from "../series-picker";
import { TextField } from "./text-field";

/** Elige una serie de la iglesia o escribe el nombre de una nueva. */
export function SeriesField({ form }: { form: UseFormReturn<SermonFormInput, unknown, SermonFormValues> }) {
  const { t } = useTranslation();
  const id = useId();
  const { control, setValue } = form;
  const [churchId, seriesId, newSeries] = useWatch({ control, name: ["church_id", "sermon_series_id", "new_series"] });
  const isNew = newSeries !== null;

  const pick = (value: string) => {
    setValue("sermon_series_id", /^\d+$/.test(value) ? Number(value) : null, { shouldDirty: true });
    setValue("new_series", value === "new" ? "" : null, { shouldDirty: true });
  };

  return (
    <div className="flex flex-col gap-3">
      <Field className="gap-2">
        <FieldLabel htmlFor={id} className="gap-1 font-semibold">
          {t("sermons.form.series_label")}<span className="font-normal text-muted-foreground">{t("sermons.form.optional")}</span>
        </FieldLabel>
        <SeriesPicker
          id={id}
          churchId={churchId}
          value={isNew ? "new" : String(seriesId ?? "none")}
          options={[
            { value: "none", label: t("sermons.form.no_series") },
            { value: "new", label: t("sermons.form.new_series") },
          ]}
          onChange={pick}
          className="h-11 bg-card"
        />
      </Field>
      {isNew && <TextField control={control} name="new_series" label={t("sermons.form.new_series_name")} autoFocus />}
    </div>
  );
}

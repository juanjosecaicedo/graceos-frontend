"use client";

import { useEffect, useMemo, useRef } from "react";
import { ImageIcon } from "lucide-react";
import { Controller, UseFormReturn } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { useTranslation } from "@/context/i18n-context";
import { CompetitionFormValues } from "../../validations/competition";

interface Props {
  form: UseFormReturn<CompetitionFormValues>;
  /** The image already saved, shown until a new one is picked. */
  currentUrl: string | null;
}

/** Promotional 16:9 image: goes in the push and on top of the competition in the app. */
export function CompetitionImageField({ form, currentUrl }: Props) {
  const { t } = useTranslation();
  const input = useRef<HTMLInputElement>(null);
  const file = form.watch("image");
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : currentUrl), [file, currentUrl]);
  useEffect(() => () => { if (file && preview) URL.revokeObjectURL(preview); }, [file, preview]);

  return (
    <Controller control={form.control} name="image" render={({ field, fieldState }) => (
      <Field data-invalid={fieldState.invalid}>
        <FieldLabel htmlFor="image">{t("daily_challenges.competitions.form.image")}</FieldLabel>
        <FieldDescription>{t("daily_challenges.competitions.form.image_hint")}</FieldDescription>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex aspect-video w-full max-w-72 items-center justify-center overflow-hidden rounded-lg border bg-muted">
            {preview
              // eslint-disable-next-line @next/next/no-img-element
              ? <img src={preview} alt={t("daily_challenges.competitions.form.image_alt")} className="size-full object-cover" />
              : <ImageIcon className="size-8 text-muted-foreground" aria-hidden />}
          </div>
          <div className="flex flex-col gap-1.5">
            <input
              ref={input} id="image" type="file" accept="image/jpeg,image/png,image/webp" className="sr-only"
              onChange={(e) => field.onChange(e.target.files?.[0] ?? null)}
            />
            <Button type="button" variant="outline" size="sm" onClick={() => input.current?.click()}>
              {preview ? t("daily_challenges.competitions.form.image_change") : t("daily_challenges.competitions.form.image_pick")}
            </Button>
            {file && (
              <span className="text-xs text-muted-foreground">
                {t("daily_challenges.competitions.form.image_file", { name: file.name, size: Math.round(file.size / 1024) })}
              </span>
            )}
          </div>
        </div>
        <FieldError errors={[fieldState.error]} />
      </Field>
    )} />
  );
}

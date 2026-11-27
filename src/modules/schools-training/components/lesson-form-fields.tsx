"use client";

import { Controller, UseFormReturn } from "react-hook-form";
import { Field, FieldLabel, FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { LessonFormData } from "@/modules/schools-training/validations";
import { CourseLessonResource } from "@/modules/schools-training/types";
import { useTranslation } from "@/context/i18n-context";
import { LessonMediaResourcesSection } from "./lesson-media-resources-section";

interface Props {
  form: UseFormReturn<LessonFormData>;
  hideCourseId?: boolean;
  churchId?: number;
  selected?: CourseLessonResource | null;
  maxOrder?: number;
  enrolledCount?: number;
}

export function LessonFormFields({
  form, hideCourseId, churchId, selected, maxOrder = 1, enrolledCount = 0,
}: Props) {
  const { t } = useTranslation();

  return (
    <div className="space-y-4">
      <Controller
        control={form.control}
        name="name"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>
              {t("schools.lessons.title_label")} <span className="text-destructive">*</span>
            </FieldLabel>
            <Input id={field.name} placeholder={t("schools.lessons.title_placeholder")} {...field} />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      {!hideCourseId && (
        <Controller
          control={form.control}
          name="course_id"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("schools.lessons.course_id_label")}</FieldLabel>
              <Input id={field.name} type="number" value={field.value ?? ""} onChange={(e) => field.onChange(e.target.value === "" ? undefined : Number(e.target.value))} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      )}

      <Controller
        control={form.control}
        name="content"
        render={({ field }) => (
          <Field>
            <FieldLabel htmlFor={field.name}>{t("schools.lessons.description_label")}</FieldLabel>
            <Textarea id={field.name} placeholder={t("schools.lessons.description_placeholder")} rows={3} value={field.value ?? ""} onChange={field.onChange} />
            <p className="text-[11px] text-muted-foreground">{t("schools.lessons.description_hint")}</p>
          </Field>
        )}
      />

      <LessonMediaResourcesSection
        key={selected?.id ?? "new"}
        form={form}
        churchId={churchId}
        maxOrder={maxOrder}
        initialVideoFile={selected?.attributes.video_file ?? null}
        initialThumbnailFile={selected?.attributes.thumbnail_file ?? null}
        initialResources={selected?.attributes.resources ?? []}
      />

      <Controller
        control={form.control}
        name="is_published"
        render={({ field }) => (
          <div className="rounded-xl border border-border/70 bg-card p-3.5 flex items-center gap-3">
            <Switch id="is_published" checked={field.value} onCheckedChange={field.onChange} />
            <label htmlFor="is_published" className="cursor-pointer space-y-0.5 flex-1">
              <p className="text-xs font-bold text-foreground leading-none">{t("schools.lessons.publish_on_save")}</p>
              <p className="text-[11px] text-muted-foreground">{t("schools.lessons.publish_on_save_desc", { count: enrolledCount })}</p>
            </label>
          </div>
        )}
      />
    </div>
  );
}

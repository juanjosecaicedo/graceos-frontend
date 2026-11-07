"use client";

import { Controller, UseFormReturn } from "react-hook-form";
import { Field, FieldLabel, FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { LessonFormData } from "@/modules/schools-training/validations";
import { useTranslation } from "@/context/i18n-context";

export function LessonFormFields({ form, hideCourseId }: { form: UseFormReturn<LessonFormData>; hideCourseId?: boolean }) {
  const { t } = useTranslation();

  return (
    <div className="space-y-3">
      <Controller
        control={form.control}
        name="name"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>{t("schools.lessons.name_label")}</FieldLabel>
            <Input id={field.name} placeholder={t("schools.lessons.name_placeholder")} {...field} />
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
            <FieldLabel htmlFor={field.name}>{t("schools.lessons.content_label")}</FieldLabel>
            <Textarea id={field.name} placeholder={t("schools.lessons.content_placeholder")} rows={3} value={field.value ?? ""} onChange={field.onChange} />
          </Field>
        )}
      />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Controller
          control={form.control}
          name="order"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("schools.lessons.order_label")}</FieldLabel>
              <Input id={field.name} type="number" min={1} value={field.value ?? ""} onChange={(e) => field.onChange(e.target.value === "" ? undefined : Number(e.target.value))} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          control={form.control}
          name="duration_minutes"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("schools.lessons.duration_label")}</FieldLabel>
              <Input id={field.name} type="number" min={1} value={field.value ?? ""} onChange={(e) => field.onChange(e.target.value === "" ? undefined : Number(e.target.value))} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </div>
      <Controller
        control={form.control}
        name="video_url"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>{t("schools.lessons.video_label")}</FieldLabel>
            <Input id={field.name} placeholder={t("schools.lessons.video_placeholder")} value={field.value ?? ""} onChange={field.onChange} />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
      <Controller
        control={form.control}
        name="is_published"
        render={({ field }) => (
          <div className="flex items-center gap-2 pt-1">
            <Switch id="is_published" checked={field.value} onCheckedChange={field.onChange} />
            <FieldLabel htmlFor="is_published" className="cursor-pointer text-xs">{t("schools.lessons.published")}</FieldLabel>
          </div>
        )}
      />
    </div>
  );
}


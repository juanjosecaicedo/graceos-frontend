"use client";

import { useState } from "react";
import { Controller, UseFormReturn, useWatch } from "react-hook-form";
import { Field, FieldLabel, FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CourseFormData } from "@/modules/schools-training/validations";
import { CourseTutorSummary, LessonFileSummary } from "@/modules/schools-training/types";
import ChruchComboboxField from "@/components/church-field";
import MemberMultiSelectField from "@/components/form/member-multi-select-field";
import { FilePickerField, type PickedFile } from "@/components/file-picker";
import { useTranslation } from "@/context/i18n-context";
import { CoursePublicToggleField } from "./course-public-toggle-field";

interface Props {
  form: UseFormReturn<CourseFormData>;
  initialTutors?: CourseTutorSummary[];
  initialThumbnail?: LessonFileSummary | null;
}

export function CourseFormFields({ form, initialTutors = [], initialThumbnail = null }: Props) {
  const { t } = useTranslation();
  const watchedChurchId = useWatch({ control: form.control, name: "church_id" });
  const [thumbnail, setThumbnail] = useState<PickedFile | null>(initialThumbnail);

  return (
    <div className="space-y-3 pt-1">
      <Controller
        control={form.control}
        name="name"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>{t("schools.form.name_label")}</FieldLabel>
            <Input id={field.name} placeholder={t("schools.form.name_placeholder")} {...field} />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
      <Controller
        control={form.control}
        name="description"
        render={({ field }) => (
          <Field>
            <FieldLabel htmlFor={field.name}>{t("schools.form.description_label")}</FieldLabel>
            <Textarea id={field.name} placeholder={t("schools.form.description_placeholder")} rows={3} value={field.value ?? ""} onChange={field.onChange} />
          </Field>
        )}
      />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Controller
          control={form.control}
          name="level"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("schools.form.level_label")}</FieldLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <SelectTrigger id={field.name} className="w-full"><SelectValue placeholder={t("schools.form.level_placeholder")} /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="basic">{t("schools.levels.basic")}</SelectItem>
                  <SelectItem value="intermediate">{t("schools.levels.intermediate")}</SelectItem>
                  <SelectItem value="advanced">{t("schools.levels.advanced")}</SelectItem>
                </SelectContent>
              </Select>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          control={form.control}
          name="status"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("schools.form.status_label")}</FieldLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <SelectTrigger id={field.name} className="w-full"><SelectValue placeholder={t("schools.form.status_placeholder")} /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">{t("schools.status.active")}</SelectItem>
                  <SelectItem value="inactive">{t("schools.status.inactive")}</SelectItem>
                </SelectContent>
              </Select>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </div>
      <Controller
        control={form.control}
        name="church_id"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>{t("schools.form.church_label")}</FieldLabel>
            <ChruchComboboxField type="openField" id={field.name} value={field.value ? Number(field.value) : undefined} onChange={(val) => field.onChange(val !== undefined && val !== null ? Number(val) : undefined)} placeholder={t("schools.form.church_placeholder")} />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
      <MemberMultiSelectField form={form} name="tutor_ids" label={t("schools.form.tutors_label")} placeholder={t("schools.form.tutors_placeholder")} filterChurchId={watchedChurchId} initialMembers={initialTutors.map((tu) => ({ id: tu.id, full_name: tu.full_name, color: tu.color ?? undefined }))} />
      <FilePickerField label={t("schools.form.thumbnail_label")} value={thumbnail} onChange={(f) => { setThumbnail(f); form.setValue("thumbnail_file_id", f?.id ?? null, { shouldDirty: true }); }} accept={["image/*"]} churchId={watchedChurchId} aspect="banner" emptyLabel={t("schools.form.upload_thumbnail")} />
      <CoursePublicToggleField form={form} />
    </div>
  );
}

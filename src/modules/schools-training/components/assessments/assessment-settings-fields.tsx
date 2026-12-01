"use client";

import { Controller, UseFormReturn } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { useTranslation } from "@/context/i18n-context";
import { CourseLessonResource } from "../../types";
import { AssessmentFormValues } from "../../validations/assessment";

interface Props {
  form: UseFormReturn<AssessmentFormValues>;
  lessons: CourseLessonResource[];
}

const FINAL = "final";
const toNumberOrNull = (v: string) => (v === "" ? null : Number(v));

/** Where the evaluation goes (a lesson or the final exam), its title and grading rules. */
export function AssessmentSettingsFields({ form, lessons }: Props) {
  const { t } = useTranslation();
  const { control } = form;

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <Controller control={control} name="course_lesson_id" render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel>{t("schools.assessments.form.placement")}</FieldLabel>
          <Select value={field.value === null ? FINAL : String(field.value)} onValueChange={(v) => field.onChange(v === FINAL ? null : Number(v))}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value={FINAL}>{t("schools.assessments.final_exam")}</SelectItem>
              {lessons.map((l) => (
                <SelectItem key={l.id} value={String(l.id)}>{t("schools.assessments.form.lesson_option", { order: l.attributes.order, name: l.attributes.name })}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FieldDescription>{t("schools.assessments.form.placement_hint")}</FieldDescription>
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )} />
      <Controller control={control} name="title" render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor="assessment_title">{t("schools.assessments.form.title")} *</FieldLabel>
          <Input id="assessment_title" {...field} placeholder={t("schools.assessments.form.title_placeholder")} aria-invalid={fieldState.invalid} />
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )} />
      <Controller control={control} name="description" render={({ field }) => (
        <Field className="md:col-span-2">
          <FieldLabel htmlFor="assessment_description">{t("schools.assessments.form.description")}</FieldLabel>
          <Textarea id="assessment_description" rows={2} {...field} placeholder={t("schools.assessments.form.description_placeholder")} />
        </Field>
      )} />
      <div className="grid grid-cols-3 gap-3 md:col-span-2">
        <Controller control={control} name="passing_score" render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor="passing_score">{t("schools.assessments.form.passing_score")}</FieldLabel>
            <Input id="passing_score" type="number" min={1} max={100} value={field.value} onChange={(e) => field.onChange(Number(e.target.value))} />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )} />
        <Controller control={control} name="max_attempts" render={({ field }) => (
          <Field>
            <FieldLabel htmlFor="max_attempts">{t("schools.assessments.form.max_attempts")}</FieldLabel>
            <Input id="max_attempts" type="number" min={1} max={10} value={field.value} onChange={(e) => field.onChange(Number(e.target.value))} />
          </Field>
        )} />
        <Controller control={control} name="time_limit_minutes" render={({ field }) => (
          <Field>
            <FieldLabel htmlFor="time_limit">{t("schools.assessments.form.time_limit")}</FieldLabel>
            <Input id="time_limit" type="number" min={1} max={600} value={field.value ?? ""} placeholder={t("schools.assessments.form.no_limit")} onChange={(e) => field.onChange(toNumberOrNull(e.target.value))} />
          </Field>
        )} />
      </div>
      <Controller control={control} name="answers_visibility" render={({ field }) => (
        <Field className="md:col-span-2">
          <FieldLabel>{t("schools.assessments.form.answers_visibility")}</FieldLabel>
          <Select value={field.value} onValueChange={field.onChange}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {(["after_submit", "after_pass", "never"] as const).map((v) => (
                <SelectItem key={v} value={v}>{t(`schools.assessments.visibility.${v}`)}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
      )} />
    </div>
  );
}

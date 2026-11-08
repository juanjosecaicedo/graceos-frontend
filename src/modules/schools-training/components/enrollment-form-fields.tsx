"use client";

import { Controller, UseFormReturn } from "react-hook-form";
import { Field, FieldLabel, FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EnrollmentFormData } from "@/modules/schools-training/validations";
import MemberComboboxField from "@/components/member-field";
import { useTranslation } from "@/context/i18n-context";

export function EnrollmentFormFields({ form, hideCourseId }: { form: UseFormReturn<EnrollmentFormData>; hideCourseId?: boolean }) {
  const { t } = useTranslation();

  return (
    <div className="space-y-3">
      {!hideCourseId && (
        <Controller
          control={form.control}
          name="course_id"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("schools.enrollments.course_id_label")}</FieldLabel>
              <Input id={field.name} type="number" value={field.value ?? ""} onChange={(e) => field.onChange(e.target.value === "" ? undefined : Number(e.target.value))} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      )}
      <Controller
        control={form.control}
        name="member_id"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>{t("schools.enrollments.member_label")}</FieldLabel>
            <MemberComboboxField type="openField" id={field.name} value={field.value ? Number(field.value) : undefined} onChange={(val) => field.onChange(val !== undefined && val !== null ? Number(val) : undefined)} placeholder={t("schools.enrollments.member_placeholder")} />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
      <Controller
        control={form.control}
        name="enrolled_at"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>{t("schools.enrollments.enrolled_at_label")}</FieldLabel>
            <Input id={field.name} type="date" {...field} />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Controller
          control={form.control}
          name="status"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("schools.enrollments.status_label")}</FieldLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <SelectTrigger id={field.name} className="w-full"><SelectValue placeholder={t("schools.enrollments.status_placeholder")} /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">{t("schools.status.active")}</SelectItem>
                  <SelectItem value="complete">{t("schools.enrollments.status_complete")}</SelectItem>
                  <SelectItem value="canceled">{t("schools.enrollments.status_canceled")}</SelectItem>
                </SelectContent>
              </Select>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          control={form.control}
          name="progress"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("schools.enrollments.progress_label")}</FieldLabel>
              <Input id={field.name} type="number" min={0} max={100} value={field.value ?? 0} onChange={(e) => field.onChange(e.target.value === "" ? 0 : Number(e.target.value))} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </div>
      <Controller
        control={form.control}
        name="completed_at"
        render={({ field }) => (
          <Field>
            <FieldLabel htmlFor={field.name}>{t("schools.enrollments.completed_at_label")}</FieldLabel>
            <Input id={field.name} type="date" value={field.value ?? ""} onChange={(e) => field.onChange(e.target.value || null)} />
          </Field>
        )}
      />
    </div>
  );
}

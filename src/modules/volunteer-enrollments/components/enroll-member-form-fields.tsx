"use client";

import React from "react";
import { Controller, UseFormReturn } from "react-hook-form";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import MemberComboboxField from "@/components/member-field";
import { EnrollMemberFormData } from "../validations";
import { useTranslation } from "@/context/i18n-context";

export function EnrollMemberFormFields({
  form,
}: {
  form: UseFormReturn<EnrollMemberFormData>;
}) {
  const { t } = useTranslation();

  return (
    <>
      <Controller
        control={form.control}
        name="member_id"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid} className="flex flex-col">
            <FieldLabel htmlFor={field.name}>
              {t("volunteering.enrollments.dialogs.member_label")}
            </FieldLabel>
            <MemberComboboxField
              type="openField"
              id={field.name}
              aria-invalid={fieldState.invalid}
              value={field.value ?? null}
              placeholder={t("volunteering.enrollments.dialogs.member_placeholder")}
              onChange={(value) => field.onChange(value)}
            />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
      <Controller
        control={form.control}
        name="notes"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>
              {t("volunteering.enrollments.dialogs.notes_label")}
            </FieldLabel>
            <Textarea id={field.name} aria-invalid={fieldState.invalid} rows={3} {...field} />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
    </>
  );
}


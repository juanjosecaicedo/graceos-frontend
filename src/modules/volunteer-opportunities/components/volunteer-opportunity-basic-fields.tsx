"use client";

import React from "react";
import { Controller, UseFormReturn } from "react-hook-form";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import TagsInputField from "@/components/forms/TagsInputField";
import { VolunteerOpportunityFormData } from "../validations";
import { useTranslation } from "@/context/i18n-context";

export function VolunteerOpportunityBasicFields({
  form,
}: {
  form: UseFormReturn<VolunteerOpportunityFormData>;
}) {
  const { t } = useTranslation();

  return (
    <>
      <Controller
        control={form.control}
        name="title"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>
              {t("volunteering.opportunities.form.title_label")}
            </FieldLabel>
            <Input
              id={field.name}
              aria-invalid={fieldState.invalid}
              placeholder={t("volunteering.opportunities.form.title_placeholder")}
              {...field}
            />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      <Controller
        control={form.control}
        name="description"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>
              {t("volunteering.opportunities.form.description_label")}
            </FieldLabel>
            <Textarea
              id={field.name}
              aria-invalid={fieldState.invalid}
              rows={4}
              placeholder={t("volunteering.opportunities.form.description_placeholder")}
              {...field}
            />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      <TagsInputField
        form={form}
        name="required_skills"
        label={t("volunteering.opportunities.form.required_skills_label")}
        placeholder={t("volunteering.opportunities.form.required_skills_placeholder")}
      />

      <Controller
        control={form.control}
        name="time_commitment"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>
              {t("volunteering.opportunities.form.time_commitment_label")}
            </FieldLabel>
            <Input
              id={field.name}
              aria-invalid={fieldState.invalid}
              placeholder={t("volunteering.opportunities.form.time_commitment_placeholder")}
              {...field}
            />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
    </>
  );
}


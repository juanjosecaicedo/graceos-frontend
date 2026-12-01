"use client";

import { useFormContext, Controller } from "react-hook-form";
import { Field, FieldLabel, FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { ColorSelectField } from "@/components/form/color-select-field";
import ChruchComboboxField from "@/components/church-field";
import type { MemberFormValues } from "../../validations/memberFormValidation";
import { useTranslation } from "@/context/i18n-context";
import { GenderSelectField, MaritalStatusSelectField } from "./DemographicSelectFields";

export function PersonalDemographicFields({ isPublic = false }: { isPublic?: boolean }) {
  const form = useFormContext<MemberFormValues>();
  const errors = form.formState.errors.personal;
  const { t } = useTranslation();

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Field data-invalid={!!errors?.birthDate}>
          <FieldLabel htmlFor="birthDate">{t("members.form_fields.personal.birth_date")}</FieldLabel>
          <Input id="birthDate" type="date" {...form.register("personal.birthDate")} aria-invalid={!!errors?.birthDate} />
          {errors?.birthDate && <FieldError errors={[errors.birthDate]} />}
        </Field>
        <GenderSelectField control={form.control} name="personal.gender" />
        <MaritalStatusSelectField control={form.control} name="personal.maritalStatus" id="maritalStatus" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <ColorSelectField control={form.control} name="personal.color" label={t("members.form_fields.personal.color")} />
        <Controller
          control={form.control}
          name="personal.churchId"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("members.form_fields.personal.church")}</FieldLabel>
              <ChruchComboboxField
                type="openField"
                id={field.name}
                aria-invalid={fieldState.invalid}
                value={field.value ? Number(field.value) : undefined}
                onChange={(val) => field.onChange(val !== undefined && val !== null ? Number(val) : null)}
                placeholder={t("members.form_fields.personal.church")}
                isPublic={isPublic}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </div>
    </>
  );
}

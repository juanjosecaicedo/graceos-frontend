"use client";

import { useFormContext, Controller } from "react-hook-form";
import { Field, FieldLabel, FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ColorSelectField } from "@/components/form/color-select-field";
import ChruchComboboxField from "@/components/church-field";
import type { MemberFormValues } from "../../validations/memberFormValidation";
import { useTranslation } from "@/context/i18n-context";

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
        <Controller
          name="personal.gender"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="gender">{t("members.form_fields.personal.gender")}</FieldLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id="gender" aria-invalid={fieldState.invalid}>
                  <SelectValue placeholder={t("members.form_fields.personal.select_gender")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="male">{t("members.form_fields.personal.gender_male")}</SelectItem>
                  <SelectItem value="female">{t("members.form_fields.personal.gender_female")}</SelectItem>
                  <SelectItem value="other">{t("members.form_fields.personal.gender_other")}</SelectItem>
                </SelectContent>
              </Select>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          name="personal.maritalStatus"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="maritalStatus">{t("members.form_fields.personal.marital_status")}</FieldLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id="maritalStatus" aria-invalid={fieldState.invalid}>
                  <SelectValue placeholder={t("members.form_fields.personal.select_marital")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="single">{t("members.form_fields.personal.marital_single")}</SelectItem>
                  <SelectItem value="married">{t("members.form_fields.personal.marital_married")}</SelectItem>
                  <SelectItem value="divorced">{t("members.form_fields.personal.marital_divorced")}</SelectItem>
                  <SelectItem value="widowed">{t("members.form_fields.personal.marital_widowed")}</SelectItem>
                </SelectContent>
              </Select>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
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


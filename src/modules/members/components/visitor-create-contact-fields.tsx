"use client";

import { Controller, UseFormReturn } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Field, FieldLabel, FieldError } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTranslation } from "@/context/i18n-context";
import type { VisitorFormValues } from "../validations/visitorValidation";

export function VisitorCreateContactFields({
  form,
}: {
  form: UseFormReturn<VisitorFormValues>;
}) {
  const { t } = useTranslation();
  const errors = form.formState.errors;

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field data-invalid={!!errors.email}>
          <FieldLabel htmlFor="email">{t("members.form_fields.personal.email")}</FieldLabel>
          <Input id="email" type="email" {...form.register("email")} aria-invalid={!!errors.email} />
          {errors.email && <FieldError errors={[errors.email]} />}
        </Field>
        <Field data-invalid={!!errors.phone}>
          <FieldLabel htmlFor="phone">{t("members.form_fields.personal.phone")}</FieldLabel>
          <Input id="phone" {...form.register("phone")} aria-invalid={!!errors.phone} />
          {errors.phone && <FieldError errors={[errors.phone]} />}
        </Field>
      </div>
      <Field data-invalid={!!errors.address}>
        <FieldLabel htmlFor="address">{t("members.form_fields.personal.address")}</FieldLabel>
        <Input id="address" {...form.register("address")} aria-invalid={!!errors.address} />
        {errors.address && <FieldError errors={[errors.address]} />}
      </Field>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Field data-invalid={!!errors.birth_date}>
          <FieldLabel htmlFor="birth_date">{t("members.form_fields.personal.birth_date")}</FieldLabel>
          <Input id="birth_date" type="date" {...form.register("birth_date")} aria-invalid={!!errors.birth_date} />
          {errors.birth_date && <FieldError errors={[errors.birth_date]} />}
        </Field>
        <Controller
          control={form.control}
          name="gender"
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
          control={form.control}
          name="marital_status"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="marital_status">{t("members.form_fields.personal.marital_status")}</FieldLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id="marital_status" aria-invalid={fieldState.invalid}>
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
    </>
  );
}


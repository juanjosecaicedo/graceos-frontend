"use client";

import { UseFormReturn } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Field, FieldLabel, FieldError } from "@/components/ui/field";
import { useTranslation } from "@/context/i18n-context";
import type { VisitorFormValues } from "../validations/visitorValidation";
import { GenderSelectField, MaritalStatusSelectField } from "./forms/DemographicSelectFields";

export function VisitorCreateContactFields({ form }: { form: UseFormReturn<VisitorFormValues> }) {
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
        <GenderSelectField control={form.control} name="gender" />
        <MaritalStatusSelectField control={form.control} name="marital_status" />
      </div>
    </>
  );
}

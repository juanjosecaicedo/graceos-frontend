"use client";

import Image from "next/image";
import { Controller, type Control } from "react-hook-form";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useTranslation } from "@/context/i18n-context";
import type { FinanceFormData } from "../../validations";

const FINANCE_SOFTWARE_OPTIONS = [
  { label: "Dataico", value: "dataico", imageUrl: "https://app.dataico.com/svg/dataico-logo.svg" },
  { label: "Siigo", value: "siigo", imageUrl: "https://www.siigo.com/_next/static/media/logo-slogan.0859d43c.webp" },
];

export function FinanceBillingSoftwareField({ control }: { control: Control<FinanceFormData> }) {
  const { t } = useTranslation();

  return (
    <Controller
      control={control}
      name="finance_billing_software"
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={field.name}>{t("settings.finance.software_label")}</FieldLabel>
          <Select onValueChange={field.onChange} value={field.value}>
            <SelectTrigger id={field.name} aria-invalid={fieldState.invalid} className="w-full">
              <SelectValue placeholder={t("settings.finance.billing_software_placeholder")} />
            </SelectTrigger>
            <SelectContent>
              {FINANCE_SOFTWARE_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  <Image width={25} height={25} src={option.imageUrl} alt={option.label} className="h-4 w-4" />{" "}
                  <span>{option.label}</span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FieldDescription>{t("settings.finance.billing_software_description")}</FieldDescription>
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );
}

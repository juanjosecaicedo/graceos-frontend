"use client";

import { Controller, type Control } from "react-hook-form";
import type { ChurchFormData } from "@/modules/churches/validations";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useTranslation } from "@/context/i18n-context";

interface Props {
  control: Control<ChurchFormData>;
  districts?: Array<{ id: string | number; attributes: { name: string } }>;
}

export function ChurchDistrictField({ control, districts = [] }: Props) {
  const { t } = useTranslation();

  return (
    <Controller
      control={control}
      name="district_id"
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={field.name}>{t("churches.form.district_label")}</FieldLabel>
          <Select value={field.value ? String(field.value) : "none"} onValueChange={(val) => field.onChange(val === "none" ? null : Number(val))}>
            <SelectTrigger id={field.name} aria-invalid={fieldState.invalid} className="w-full">
              <SelectValue placeholder={t("churches.form.district_placeholder")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">{t("common.none")}</SelectItem>
              {districts.map((d) => (
                <SelectItem key={d.id} value={String(d.id)}>{d.attributes.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );
}


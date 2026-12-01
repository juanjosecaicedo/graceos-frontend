"use client";

import { Controller, type Control } from "react-hook-form";
import type { ChurchFormData } from "@/modules/churches/validations";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import ChruchComboboxField from "@/components/church-field";
import MemberComboboxField from "@/components/member-field";
import { useTranslation } from "@/context/i18n-context";
import { ChurchDistrictField } from "./ChurchDistrictField";

interface Props {
  control: Control<ChurchFormData>;
  districts?: Array<{ id: string | number; attributes: { name: string } }>;
}

export function ChurchHierarchyFields({ control, districts = [] }: Props) {
  const { t } = useTranslation();

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Controller
          control={control}
          name="responsible_id"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid} className="flex flex-col">
              <FieldLabel htmlFor={field.name}>{t("churches.form.responsible_label")}</FieldLabel>
              <MemberComboboxField
                type="openField"
                id={field.name}
                aria-invalid={fieldState.invalid}
                value={field.value ? Number(field.value) : undefined}
                onChange={(val) => field.onChange(val ?? null)}
                placeholder={t("churches.form.responsible_placeholder")}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          control={control}
          name="assistant_id"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid} className="flex flex-col">
              <FieldLabel htmlFor={field.name}>{t("churches.form.assistant_label")}</FieldLabel>
              <MemberComboboxField
                type="openField"
                id={field.name}
                aria-invalid={fieldState.invalid}
                value={field.value ? Number(field.value) : undefined}
                onChange={(val) => field.onChange(val ?? null)}
                placeholder={t("churches.form.assistant_placeholder")}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </div>

      <Controller
        control={control}
        name="parent_id"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>{t("churches.form.parent_label")}</FieldLabel>
            <ChruchComboboxField
              type="openField"
              inChurch={true}
              value={field.value ? Number(field.value) : undefined}
              onChange={(val) => field.onChange(val ? Number(val) : null)}
              placeholder={t("churches.form.parent_placeholder")}
            />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      <ChurchDistrictField control={control} districts={districts} />
    </>
  );
}

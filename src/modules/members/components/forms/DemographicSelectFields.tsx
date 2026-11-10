"use client";

import { Control, Controller, FieldValues, Path } from "react-hook-form";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useTranslation } from "@/context/i18n-context";
import type { TranslationKey } from "@/types/i18n";
import { MARITAL_STATUS_VALUES, type MaritalStatus } from "@/modules/members/types/members";

interface SelectOption {
  value: string;
  labelKey: TranslationKey;
}

const GENDER_OPTIONS: readonly SelectOption[] = [
  { value: "male", labelKey: "members.form_fields.personal.gender_male" },
  { value: "female", labelKey: "members.form_fields.personal.gender_female" },
  { value: "other", labelKey: "members.form_fields.personal.gender_other" },
];

const MARITAL_LABELS: Record<MaritalStatus, TranslationKey> = {
  single: "members.form_fields.personal.marital_single",
  married: "members.form_fields.personal.marital_married",
  divorced: "members.form_fields.personal.marital_divorced",
  widowed: "members.form_fields.personal.marital_widowed",
  free_union: "members.form_fields.personal.marital_free_union",
};

const MARITAL_OPTIONS: readonly SelectOption[] = MARITAL_STATUS_VALUES.map((value) => ({
  value,
  labelKey: MARITAL_LABELS[value],
}));

interface ControlledSelectFieldProps<T extends FieldValues> {
  control: Control<T>;
  name: Path<T>;
  id: string;
  labelKey: TranslationKey;
  placeholderKey: TranslationKey;
  options: readonly SelectOption[];
}

function ControlledSelectField<T extends FieldValues>({
  control, name, id, labelKey, placeholderKey, options,
}: ControlledSelectFieldProps<T>) {
  const { t } = useTranslation();

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={id}>{t(labelKey)}</FieldLabel>
          <Select value={(field.value as string | undefined) ?? ""} onValueChange={(v) => field.onChange(v || undefined)}>
            <SelectTrigger id={id} aria-invalid={fieldState.invalid}>
              <SelectValue placeholder={t(placeholderKey)} />
            </SelectTrigger>
            <SelectContent>
              {options.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {t(option.labelKey)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );
}

/** Gender select field wired to React Hook Form. */
export function GenderSelectField<T extends FieldValues>({ control, name, id = "gender" }: { control: Control<T>; name: Path<T>; id?: string }) {
  return <ControlledSelectField control={control} name={name} id={id} labelKey="members.form_fields.personal.gender" placeholderKey="members.form_fields.personal.select_gender" options={GENDER_OPTIONS} />;
}

/** Marital status select field wired to React Hook Form. */
export function MaritalStatusSelectField<T extends FieldValues>({ control, name, id = "marital_status" }: { control: Control<T>; name: Path<T>; id?: string }) {
  return <ControlledSelectField control={control} name={name} id={id} labelKey="members.form_fields.personal.marital_status" placeholderKey="members.form_fields.personal.select_marital" options={MARITAL_OPTIONS} />;
}


"use client";

import { Control, Controller } from "react-hook-form";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { PrayerWallSettingsFormValues } from "../../validations/settings";

type NumberField = "renewal_days" | "archive_after_days" | "encouragement_max_length";

interface Props {
  control: Control<PrayerWallSettingsFormValues>;
  name: NumberField;
  label: string;
  unit: string;
}

export function SettingsNumberField({ control, name, label, unit }: Props) {
  return (
    <Controller
      control={control} name={name}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={name}>{label}</FieldLabel>
          <div className="flex items-center gap-2">
            <Input
              id={name} type="number" inputMode="numeric" className="w-28"
              value={Number.isNaN(field.value) ? "" : field.value}
              onChange={(e) => field.onChange(e.target.value === "" ? Number.NaN : Number(e.target.value))}
              onBlur={field.onBlur}
            />
            <span className="text-sm text-muted-foreground">{unit}</span>
          </div>
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );
}

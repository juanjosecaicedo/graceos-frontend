"use client";

import { Control, Controller, FieldPath } from "react-hook-form";
import { Field, FieldContent, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import { PrayerWallSettingsFormValues } from "../../validations/settings";

type BooleanField = "notify_pastors" | "encouragements_enabled" | "encouragements_require_review";

interface Props {
  control: Control<PrayerWallSettingsFormValues>;
  name: BooleanField & FieldPath<PrayerWallSettingsFormValues>;
  label: string;
  description?: string;
}

export function SettingsSwitchField({ control, name, label, description }: Props) {
  return (
    <Controller
      control={control} name={name}
      render={({ field }) => (
        <Field orientation="horizontal">
          <FieldContent>
            <FieldLabel htmlFor={name}>{label}</FieldLabel>
            {description && <FieldDescription>{description}</FieldDescription>}
          </FieldContent>
          <Switch id={name} checked={field.value} onCheckedChange={field.onChange} />
        </Field>
      )}
    />
  );
}

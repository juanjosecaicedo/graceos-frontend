"use client";

import { Control, Controller } from "react-hook-form";
import { Field, FieldContent, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import { useTranslation } from "@/context/i18n-context";
import { KidsCheckinSettingsFormValues } from "../../validations/settings";

export type SwitchName = Exclude<keyof KidsCheckinSettingsFormValues, "open_minutes_before">;

export function SettingsSwitch({ control, name }: { control: Control<KidsCheckinSettingsFormValues>; name: SwitchName }) {
  const { t } = useTranslation();

  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <Field orientation="horizontal">
          <FieldContent>
            <FieldLabel htmlFor={name}>{t(`kids_checkin.settings.fields.${name}.label`)}</FieldLabel>
            <FieldDescription>{t(`kids_checkin.settings.fields.${name}.description`)}</FieldDescription>
          </FieldContent>
          <Switch id={name} checked={field.value} onCheckedChange={field.onChange} />
        </Field>
      )}
    />
  );
}

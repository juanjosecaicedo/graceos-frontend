"use client";

import { Control, Controller } from "react-hook-form";
import { Field, FieldLabel } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import { useTranslation } from "@/context/i18n-context";
import { PRAYER_REQUEST_CATEGORIES } from "../../types";
import { PrayerWallSettingsFormValues } from "../../validations/settings";

/** One switch per category; off means hidden from the app. */
export function SettingsCategoriesField({ control }: { control: Control<PrayerWallSettingsFormValues> }) {
  const { t } = useTranslation();

  return (
    <Controller
      control={control} name="hidden_categories"
      render={({ field }) => (
        <div className="divide-y">
          {PRAYER_REQUEST_CATEGORIES.map((category) => {
            const id = `category-${category}`;
            const visible = !field.value.includes(category);
            return (
              <Field key={category} orientation="horizontal" className="py-2">
                <FieldLabel htmlFor={id} className="flex-1 font-normal">{t(`prayer_requests.category.${category}`)}</FieldLabel>
                <Switch
                  id={id} checked={visible}
                  onCheckedChange={(on) => field.onChange(
                    on ? field.value.filter((c) => c !== category) : [...field.value, category]
                  )}
                />
              </Field>
            );
          })}
        </div>
      )}
    />
  );
}

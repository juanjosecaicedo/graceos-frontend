"use client";

import { Control, Controller } from "react-hook-form";
import { Field, FieldContent, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useTranslation } from "@/context/i18n-context";
import { PRAYER_REQUEST_CATEGORIES } from "../types";
import { CreatePrayerRequestFormValues } from "../validations";

const VISIBILITIES = ["public", "anonymous", "pastoral_only"] as const;

/** Visibility, category and urgency of a new request. */
export function PrayerRequestWallFields({ control }: { control: Control<CreatePrayerRequestFormValues> }) {
  const { t } = useTranslation();

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <Controller
          control={control} name="category"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel>{t("prayer_requests.form.category_label")}</FieldLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {PRAYER_REQUEST_CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>{t(`prayer_requests.category.${c}`)}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          control={control} name="visibility"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel>{t("prayer_requests.form.visibility_label")}</FieldLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {VISIBILITIES.map((v) => (
                    <SelectItem key={v} value={v}>{t(`prayer_requests.visibility.${v}`)}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </div>
      <Controller
        control={control} name="is_urgent"
        render={({ field }) => (
          <Field orientation="horizontal" className="rounded-lg border p-3">
            <FieldContent>
              <FieldLabel htmlFor="is_urgent">{t("prayer_requests.form.urgent_label")}</FieldLabel>
              <FieldDescription>{t("prayer_requests.form.urgent_help")}</FieldDescription>
            </FieldContent>
            <Switch id="is_urgent" checked={field.value} onCheckedChange={field.onChange} />
          </Field>
        )}
      />
    </>
  );
}

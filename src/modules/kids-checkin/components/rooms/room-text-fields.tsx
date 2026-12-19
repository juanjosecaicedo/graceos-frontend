"use client";

import { Control, Controller } from "react-hook-form";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useTranslation } from "@/context/i18n-context";
import { KidRoomFormValues } from "../../validations/room";

export function RoomTextFields({ control }: { control: Control<KidRoomFormValues> }) {
  const { t } = useTranslation();

  return (
    <>
      <Controller
        control={control}
        name="name"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor="name">{t("kids_checkin.rooms.form.name")}</FieldLabel>
            <Input {...field} id="name" aria-invalid={fieldState.invalid} />
            {fieldState.error && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
      <Controller
        control={control}
        name="location"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor="location">{t("kids_checkin.rooms.form.location")}</FieldLabel>
            <Input id="location" value={field.value ?? ""} onChange={(e) => field.onChange(e.target.value || null)} />
            {fieldState.error && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
      <Controller
        control={control}
        name="is_active"
        render={({ field }) => (
          <Field orientation="horizontal">
            <FieldLabel htmlFor="is_active">{t("kids_checkin.rooms.form.is_active")}</FieldLabel>
            <Switch id="is_active" checked={field.value} onCheckedChange={field.onChange} />
          </Field>
        )}
      />
    </>
  );
}

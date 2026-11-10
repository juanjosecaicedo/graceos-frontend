"use client";

import { Controller, type UseFormReturn } from "react-hook-form";
import type { EventFormData } from "@/modules/events/validations";
import type { EventTargetAudience } from "@/modules/events/types";
import { useTranslation } from "@/context/i18n-context";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface Props {
  form: UseFormReturn<EventFormData>;
}

export function EventAudienceAttendeesFields({ form }: Props) {
  const { t } = useTranslation();

  return (
    <>
      <Controller
        control={form.control}
        name="target_audience"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>{t("events.form.target_audience_label")}</FieldLabel>
            <Select value={field.value} onValueChange={(val) => field.onChange(val as EventTargetAudience)}>
              <SelectTrigger id={field.name} aria-invalid={fieldState.invalid} className="w-full">
                <SelectValue placeholder={t("events.form.target_audience_placeholder")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="general">{t("events.target_audience.general")}</SelectItem>
                <SelectItem value="youth">{t("events.target_audience.youth")}</SelectItem>
                <SelectItem value="kids">{t("events.target_audience.kids")}</SelectItem>
                <SelectItem value="men">{t("events.target_audience.men")}</SelectItem>
                <SelectItem value="women">{t("events.target_audience.women")}</SelectItem>
                <SelectItem value="couples">{t("events.target_audience.couples")}</SelectItem>
                <SelectItem value="seniors">{t("events.target_audience.seniors")}</SelectItem>
              </SelectContent>
            </Select>
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      <Controller
        control={form.control}
        name="expected_attendees"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>{t("events.form.attendees_label")}</FieldLabel>
            <Input
              id={field.name}
              type="number"
              placeholder={t("events.form.attendees_placeholder")}
              value={field.value ?? ""}
              onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : 0)}
              aria-invalid={fieldState.invalid}
            />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
    </>
  );
}

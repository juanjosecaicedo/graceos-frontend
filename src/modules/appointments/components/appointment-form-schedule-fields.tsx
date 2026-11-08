"use client";

import { Controller, UseFormReturn, useWatch } from "react-hook-form";
import { Field, FieldError, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { MapPin, Video } from "lucide-react";
import { AppointmentFormValues } from "@/modules/appointments/validations";

interface Props {
  form: UseFormReturn<AppointmentFormValues>;
  t: (key: string) => string;
}

export function AppointmentFormScheduleFields({ form, t }: Props) {
  const watchType = useWatch({ control: form.control, name: "type" });

  return (
    <>
      <Controller
        control={form.control}
        name="type"
        render={({ field, fieldState }) => (
          <FieldSet data-invalid={fieldState.invalid} className="gap-2 md:col-span-2">
            <FieldLegend variant="label" className="mb-1">{t("appointments.form.type_label")} *</FieldLegend>
            <RadioGroup id={field.name} value={field.value} onValueChange={field.onChange} className="flex gap-4">
              <Field orientation="horizontal" className="w-auto items-center gap-2">
                <RadioGroupItem value="in_person" id="type-in-person" />
                <FieldLabel htmlFor="type-in-person" className="flex items-center gap-1.5 cursor-pointer font-normal">
                  <MapPin className="h-4 w-4 text-purple-500" />{t("appointments.form.type_in_person")}
                </FieldLabel>
              </Field>
              <Field orientation="horizontal" className="w-auto items-center gap-2">
                <RadioGroupItem value="virtual" id="type-virtual" />
                <FieldLabel htmlFor="type-virtual" className="flex items-center gap-1.5 cursor-pointer font-normal">
                  <Video className="h-4 w-4 text-cyan-500" />{t("appointments.form.type_virtual")}
                </FieldLabel>
              </Field>
            </RadioGroup>
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </FieldSet>
        )}
      />

      <Controller
        control={form.control}
        name="scheduled_at"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>{t("appointments.form.scheduled_at_label")} *</FieldLabel>
            <Input {...field} id={field.name} type="datetime-local" />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      {watchType === "in_person" && (
        <Controller
          control={form.control}
          name="location"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("appointments.form.location_label")} *</FieldLabel>
              <Input {...field} id={field.name} placeholder={t("appointments.form.location_placeholder")} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      )}

      {watchType === "virtual" && (
        <Controller
          control={form.control}
          name="meeting_link"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("appointments.form.meeting_link_label")} *</FieldLabel>
              <Input {...field} id={field.name} type="url" placeholder={t("appointments.form.meeting_link_placeholder")} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      )}

      <Controller
        control={form.control}
        name="notes"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid} className="md:col-span-2">
            <FieldLabel htmlFor={field.name}>{t("appointments.form.notes_label")}</FieldLabel>
            <Textarea {...field} id={field.name} placeholder={t("appointments.form.notes_placeholder")} rows={3} />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
    </>
  );
}

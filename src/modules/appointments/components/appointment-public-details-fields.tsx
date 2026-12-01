"use client";

import { Controller, UseFormReturn, useWatch } from "react-hook-form";
import * as z from "zod";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Video } from "lucide-react";
import { appointmentPublicFormSchema } from "./appointment-public-schema";

interface Props {
  form: UseFormReturn<z.infer<typeof appointmentPublicFormSchema>>;
  t: (key: string) => string;
}

export function AppointmentPublicDetailsFields({ form, t }: Props) {
  const watchType = useWatch({ control: form.control, name: "type" });

  return (
    <>
      {watchType === "in_person" && (
        <Controller
          control={form.control}
          name="location"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("appointments.form.location_label")}</FieldLabel>
              <Input id={field.name} placeholder={t("appointments.form.location_placeholder")} {...field} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      )}

      {watchType === "virtual" && (
        <div className="flex items-start gap-3.5 p-4 rounded-xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-800/60 text-blue-900 dark:text-blue-200 transition-all duration-200 animate-in fade-in-50">
          <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/60 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5">
            <Video className="h-5 w-5" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-semibold text-blue-950 dark:text-blue-100">
              {t("appointments.form.virtual_notice_title")}
            </p>
            <p className="text-xs text-blue-700 dark:text-blue-300 leading-relaxed">
              {t("appointments.form.virtual_notice_description")}
            </p>
          </div>
        </div>
      )}

      <Controller
        control={form.control}
        name="notes"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>{t("appointments.form.notes_label")}</FieldLabel>
            <Textarea id={field.name} placeholder={t("appointments.form.notes_placeholder")} {...field} />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
    </>
  );
}


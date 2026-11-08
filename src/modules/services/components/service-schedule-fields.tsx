"use client";

import { Controller, UseFormReturn } from "react-hook-form";
import { ServiceFormData } from "@/modules/services/validations";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DAYS_OF_WEEK } from "@/lib/utils";

const DAY_KEYS = [
  "monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday",
] as const;

interface ServiceScheduleFieldsProps {
  form: UseFormReturn<ServiceFormData>;
  t: (key: string) => string;
}

export function ServiceScheduleFields({ form, t }: ServiceScheduleFieldsProps) {
  const dayOptions = DAYS_OF_WEEK.map((day) => ({
    ...day,
    label: t(`common.days.${DAY_KEYS[day.value - 1] ?? "monday"}`),
  }));

  return (
    <>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Controller
          control={form.control}
          name="day"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("services.form.day")}</FieldLabel>
              <Select onValueChange={(v) => field.onChange(Number(v))} value={field.value?.toString()}>
                <SelectTrigger id={field.name} className="w-full"><SelectValue placeholder={t("services.form.select_day")} /></SelectTrigger>
                <SelectContent>
                  {dayOptions.map((d, i) => (<SelectItem key={i} value={d.value?.toString()}>{d.label}</SelectItem>))}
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
              <FieldLabel htmlFor={field.name}>{t("services.form.expected_attendees")}</FieldLabel>
              <Input id={field.name} type="number" value={field.value ?? 0} onChange={(e) => field.onChange(parseInt(e.target.value) || 0)} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Controller
          control={form.control}
          name="start_time"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("services.form.start_time")}</FieldLabel>
              <Input id={field.name} type="time" step="1" {...field} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          control={form.control}
          name="end_time"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("services.form.end_time")}</FieldLabel>
              <Input id={field.name} type="time" step="1" {...field} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </div>
    </>
  );
}


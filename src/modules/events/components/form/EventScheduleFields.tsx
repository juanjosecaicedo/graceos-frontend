"use client";

import type { UseFormReturn } from "react-hook-form";
import type { EventFormData } from "@/modules/events/validations";
import { useTranslation } from "@/context/i18n-context";
import DateTimeField from "@/components/form/date-time-field";

interface Props {
  form: UseFormReturn<EventFormData>;
  watchedStartDate?: string;
}

export function EventScheduleFields({ form, watchedStartDate }: Props) {
  const { t } = useTranslation();

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <DateTimeField
        form={form}
        name="start_date"
        label={t("events.form.start_label")}
        placeholder={t("events.form.start_placeholder") ?? "Seleccionar fecha y hora de inicio"}
      />
      <DateTimeField
        form={form}
        name="end_date"
        label={t("events.form.end_label")}
        placeholder={t("events.form.end_placeholder") ?? "Seleccionar fecha y hora de fin"}
        minDate={watchedStartDate ? new Date(watchedStartDate) : undefined}
      />
    </div>
  );
}

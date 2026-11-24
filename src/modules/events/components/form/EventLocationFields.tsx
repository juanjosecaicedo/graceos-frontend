"use client";

import { Controller, type UseFormReturn } from "react-hook-form";
import type { EventFormData } from "@/modules/events/validations";
import type { EventLocationType } from "@/modules/events/types";
import { useTranslation } from "@/context/i18n-context";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Globe, Video, MapPin } from "lucide-react";
import { EventGeoLocationFields } from "./EventGeoLocationFields";

interface Props {
  form: UseFormReturn<EventFormData>;
  watchedLocationType?: EventLocationType;
}

export function EventLocationFields({ form, watchedLocationType }: Props) {
  const { t } = useTranslation();

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Controller
          control={form.control}
          name="location_type"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("events.form.location_type_label")}</FieldLabel>
              <Select value={field.value} onValueChange={(val) => field.onChange(val as EventLocationType)}>
                <SelectTrigger id={field.name} aria-invalid={fieldState.invalid} className="w-full">
                  <SelectValue placeholder={t("events.form.location_type_placeholder")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="in_person">
                    <div className="flex items-center gap-2"><MapPin className="h-4 w-4 text-emerald-600" aria-hidden="true" /><span>{t("events.location_type.in_person")}</span></div>
                  </SelectItem>
                  <SelectItem value="online">
                    <div className="flex items-center gap-2"><Video className="h-4 w-4 text-blue-600" aria-hidden="true" /><span>{t("events.location_type.online")}</span></div>
                  </SelectItem>
                  <SelectItem value="hybrid">
                    <div className="flex items-center gap-2"><Globe className="h-4 w-4 text-purple-600" aria-hidden="true" /><span>{t("events.location_type.hybrid")}</span></div>
                  </SelectItem>
                </SelectContent>
              </Select>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          control={form.control}
          name="location"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("events.form.location_label")}</FieldLabel>
              <Input id={field.name} aria-invalid={fieldState.invalid} placeholder={t("events.form.location_placeholder")} {...field} value={field.value ?? ""} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        {(watchedLocationType === "online" || watchedLocationType === "hybrid") && (
          <Controller
            control={form.control}
            name="meeting_link"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>{t("events.form.meeting_link_label")}</FieldLabel>
                <Input id={field.name} aria-invalid={fieldState.invalid} placeholder={t("events.form.meeting_link_placeholder")} {...field} value={field.value ?? ""} />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
        )}
      </div>

      {watchedLocationType !== "online" && (
        <EventGeoLocationFields form={form} />
      )}
    </div>
  );
}

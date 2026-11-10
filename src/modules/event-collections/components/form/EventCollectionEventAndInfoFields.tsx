"use client";

import { Control, Controller } from "react-hook-form";
import { CreateEventCollectionInput } from "../../validations/eventCollectionValidation";
import { EventResource } from "@/modules/events/types";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Props {
  control: Control<CreateEventCollectionInput>;
  formId: string;
  events: EventResource[];
  isLoadingEvents: boolean;
  t: (key: string) => string;
}

export function EventCollectionEventAndInfoFields({
  control,
  formId,
  events,
  isLoadingEvents,
  t,
}: Props) {
  return (
    <>
      <Controller
        control={control}
        name="event_id"
        render={({ field, fieldState }) => {
          const inputId = `${formId}-${field.name}`;
          const errorId = `${inputId}-error`;
          return (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={inputId}>{t("eventCollections.form.event")}</FieldLabel>
              <Select onValueChange={(val) => field.onChange(parseInt(val))} value={field.value?.toString() ?? ""} disabled={isLoadingEvents}>
                <SelectTrigger id={inputId} aria-invalid={fieldState.invalid} aria-describedby={fieldState.invalid ? errorId : undefined}>
                  <SelectValue placeholder={t("eventCollections.form.select_event")} />
                </SelectTrigger>
                <SelectContent>
                  {events.map((event) => (
                    <SelectItem key={event.id} value={event.id.toString()}>{event.attributes.title}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {fieldState.invalid && <FieldError id={errorId} errors={[fieldState.error]} />}
            </Field>
          );
        }}
      />

      <Controller
        control={control}
        name="name"
        render={({ field, fieldState }) => {
          const inputId = `${formId}-${field.name}`;
          const errorId = `${inputId}-error`;
          return (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={inputId}>{t("eventCollections.form.title")}</FieldLabel>
              <Input id={inputId} aria-invalid={fieldState.invalid} aria-describedby={fieldState.invalid ? errorId : undefined} placeholder={t("eventCollections.form.title_placeholder")} {...field} />
              {fieldState.invalid && <FieldError id={errorId} errors={[fieldState.error]} />}
            </Field>
          );
        }}
      />

      <Controller
        control={control}
        name="description"
        render={({ field, fieldState }) => {
          const inputId = `${formId}-${field.name}`;
          const errorId = `${inputId}-error`;
          return (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={inputId}>{t("eventCollections.form.description")}</FieldLabel>
              <Textarea id={inputId} aria-invalid={fieldState.invalid} aria-describedby={fieldState.invalid ? errorId : undefined} placeholder={t("eventCollections.form.description_placeholder")} {...field} />
              {fieldState.invalid && <FieldError id={errorId} errors={[fieldState.error]} />}
            </Field>
          );
        }}
      />
    </>
  );
}

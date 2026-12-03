"use client";

import { Controller } from "react-hook-form";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { EventScheduleFields } from "./form/EventScheduleFields";
import { EventServiceExceptionPrompt } from "./form/event-service-exception-prompt";
import { EventLocationFields } from "./form/EventLocationFields";
import { EventCategoryStatusFields } from "./form/EventCategoryStatusFields";
import { EventAudienceAttendeesFields } from "./form/EventAudienceAttendeesFields";
import { EventRegistrationSection } from "./form/EventRegistrationSection";
import { EventPaymentSection } from "./form/EventPaymentSection";
import { EventOrganizationFields } from "./form/EventOrganizationFields";
import { useEventFormState } from "./form/useEventFormState";
import type { EventFormProps } from "./form/eventFormTypes";
import { notifyInvalidEventForm } from "./form/eventFormInvalid";

export function EventForm(props: EventFormProps) {
  const {
    form, t, selectedFile, setSelectedFile, editorRef, handleEditorReady, onSubmit,
    watchedLocationType, watchedChurchId, watchedRequiresRegistration,
    watchedIsPaid, watchedCurrency, watchedStartDate, watchedRegStartDate,
    replacedServiceIds, toggleReplacedService,
  } = useEventFormState(props);

  return (
    <form onSubmit={form.handleSubmit(onSubmit, (errors) => notifyInvalidEventForm(errors, t))} className="space-y-6">
      <div className="space-y-4">
        <Controller
          control={form.control}
          name="title"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("events.form.title_label")}</FieldLabel>
              <Input id={field.name} aria-invalid={fieldState.invalid} placeholder={t("events.form.title_placeholder")} {...field} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <EventScheduleFields form={form} watchedStartDate={watchedStartDate} />
        <EventServiceExceptionPrompt
          churchId={watchedChurchId}
          startDate={watchedStartDate}
          selectedServiceIds={replacedServiceIds}
          onToggleService={toggleReplacedService}
        />
        <EventLocationFields form={form} watchedLocationType={watchedLocationType} />

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <EventCategoryStatusFields form={form} />
          <EventAudienceAttendeesFields form={form} />
        </div>
      </div>

      <EventRegistrationSection form={form} watchedRequiresRegistration={watchedRequiresRegistration} watchedRegStartDate={watchedRegStartDate} />
      <EventPaymentSection form={form} watchedIsPaid={watchedIsPaid} watchedCurrency={watchedCurrency} />

      <EventOrganizationFields
        form={form}
        watchedChurchId={watchedChurchId}
        selectedFile={selectedFile}
        onFileSelect={(file) => {
          setSelectedFile(file);
          form.setValue("file_id", file?.id ?? null);
        }}
        editorRef={editorRef}
        onEditorReady={handleEditorReady}
      />

      <div className="flex justify-end gap-2 pt-4">
        {props.onCancel && (
          <Button type="button" variant="outline" onClick={props.onCancel}>
            {t("common.cancel")}
          </Button>
        )}
        <Button type="submit" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting
            ? t("events.form.btn_saving")
            : props.mode === "create"
              ? t("events.form.btn_create")
              : t("events.form.btn_update")}
        </Button>
      </div>
    </form>
  );
}

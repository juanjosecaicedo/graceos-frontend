"use client";

import { useState } from "react";
import { useTranslation } from "@/context/i18n-context";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CreateServiceExceptionPayload, ServiceExceptionAttributes, ServiceExceptionType, ServiceResource } from "../types";
import { getIsoWeekdayFromDate, getTranslatedServiceDayName, ServiceExceptionTypeFields } from "./service-exception-type-fields";

interface ServiceExceptionFormProps {
  service: ServiceResource;
  initialData?: (ServiceExceptionAttributes & { id?: string | number }) | null;
  isSubmitting: boolean;
  onSubmit: (payload: CreateServiceExceptionPayload, editId?: string | number) => Promise<void>;
  onCancel: () => void;
}

export function ServiceExceptionForm({ service, initialData, isSubmitting, onSubmit, onCancel }: ServiceExceptionFormProps) {
  const { t } = useTranslation();
  const [exceptionDate, setExceptionDate] = useState(initialData?.exception_date?.slice(0, 10) ?? "");
  const [applyToAll, setApplyToAll] = useState(false);
  const [type, setType] = useState<ServiceExceptionType>(initialData?.type ?? "replaced_by_event");
  const [replacementEventId, setReplacementEventId] = useState<number | null>(initialData?.replacement_event_id ?? null);
  const [overrideStartTime, setOverrideStartTime] = useState(initialData?.override_start_time ?? service.attributes.start_time);
  const [overrideEndTime, setOverrideEndTime] = useState(initialData?.override_end_time ?? service.attributes.end_time);
  const [suppressReminders, setSuppressReminders] = useState(initialData?.suppress_reminders ?? true);
  const [reason, setReason] = useState(initialData?.reason ?? "");
  const [notes, setNotes] = useState(initialData?.notes ?? "");

  const expectedDay = service.attributes.day;
  const expectedDayName = getTranslatedServiceDayName(expectedDay, t);
  const isInvalidDay = Boolean(exceptionDate && getIsoWeekdayFromDate(exceptionDate) !== expectedDay);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!exceptionDate || isInvalidDay) return;
    await onSubmit({
      church_id: service.attributes.church_id,
      service_id: Number(service.id),
      apply_to_all_day_services: !initialData?.id ? applyToAll : undefined,
      exception_date: exceptionDate,
      type,
      replacement_event_id: type === "replaced_by_event" ? replacementEventId : null,
      override_start_time: type === "rescheduled" ? overrideStartTime : null,
      override_end_time: type === "rescheduled" ? overrideEndTime : null,
      suppress_reminders: suppressReminders,
      reason: reason.trim() || null,
      notes: notes.trim() || null,
    }, initialData?.id);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field data-invalid={isInvalidDay}>
          <FieldLabel>{t("services.exceptions.form.date_label")}</FieldLabel>
          <Input type="date" value={exceptionDate} onChange={(e) => setExceptionDate(e.target.value)} required />
          <p className="text-xs text-muted-foreground">{t("services.exceptions.form.date_helper", { day: expectedDayName })}</p>
          {isInvalidDay && <FieldError errors={[{ message: t("services.exceptions.form.date_invalid", { day: expectedDayName }) }]} />}
        </Field>
        <Field>
          <FieldLabel>{t("services.exceptions.form.type_label")}</FieldLabel>
          <Select value={type} onValueChange={(v) => setType(v as ServiceExceptionType)}>
            <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="cancelled">{t("services.exceptions.types.cancelled")}</SelectItem>
              <SelectItem value="replaced_by_event">{t("services.exceptions.types.replaced_by_event")}</SelectItem>
              <SelectItem value="rescheduled">{t("services.exceptions.types.rescheduled")}</SelectItem>
            </SelectContent>
          </Select>
        </Field>
      </div>
      {!initialData?.id && (
        <label className="flex items-center gap-2 text-xs cursor-pointer">
          <Checkbox checked={applyToAll} onCheckedChange={(v) => setApplyToAll(Boolean(v))} />
          <span>{t("services.exceptions.form.apply_to_all", { day: expectedDayName })}</span>
        </label>
      )}
      <ServiceExceptionTypeFields
        churchId={service.attributes.church_id} exceptionDate={exceptionDate} type={type}
        replacementEventId={replacementEventId} onReplacementEventChange={setReplacementEventId}
        overrideStartTime={overrideStartTime} onOverrideStartTimeChange={setOverrideStartTime}
        overrideEndTime={overrideEndTime} onOverrideEndTimeChange={setOverrideEndTime}
        suppressReminders={suppressReminders} onSuppressRemindersChange={setSuppressReminders}
        reason={reason} onReasonChange={setReason} notes={notes} onNotesChange={setNotes}
      />
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" size="sm" onClick={onCancel}>{t("common.cancel")}</Button>
        <Button type="submit" size="sm" disabled={isSubmitting || !exceptionDate || isInvalidDay}>
          {isSubmitting ? t("services.exceptions.form.saving") : initialData?.id ? t("services.exceptions.form.update_button") : t("services.exceptions.form.save_button")}
        </Button>
      </div>
    </form>
  );
}

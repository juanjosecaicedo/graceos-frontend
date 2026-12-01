"use client";

import { useMemo } from "react";
import { useTranslation } from "@/context/i18n-context";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useEvents } from "@/modules/events/hooks/useEvents";
import { ServiceExceptionType } from "../types";

export const SERVICE_DAY_I18N_KEYS: Record<number, string> = {
  1: "monday", 2: "tuesday", 3: "wednesday", 4: "thursday", 5: "friday", 6: "saturday", 7: "sunday",
};

export function getTranslatedServiceDayName(
  day: number,
  t: (key: string, params?: Record<string, string | number>) => string,
): string {
  const key = SERVICE_DAY_I18N_KEYS[day];
  return key ? t(`common.days.${key}`) : "";
}

export function getIsoWeekdayFromDate(dateStr?: string): number | null {
  if (!dateStr || dateStr.length < 10) return null;
  const [y, m, d] = dateStr.slice(0, 10).split("-").map(Number);
  if (!y || !m || !d) return null;
  const jsDay = new Date(y, m - 1, d).getDay();
  return jsDay === 0 ? 7 : jsDay;
}

interface ServiceExceptionTypeFieldsProps {
  churchId: number;
  exceptionDate: string;
  type: ServiceExceptionType;
  replacementEventId: number | null;
  onReplacementEventChange: (id: number | null) => void;
  overrideStartTime: string;
  onOverrideStartTimeChange: (val: string) => void;
  overrideEndTime: string;
  onOverrideEndTimeChange: (val: string) => void;
  suppressReminders: boolean;
  onSuppressRemindersChange: (val: boolean) => void;
  reason: string;
  onReasonChange: (val: string) => void;
  notes: string;
  onNotesChange: (val: string) => void;
}

export function ServiceExceptionTypeFields(props: ServiceExceptionTypeFieldsProps) {
  const { t } = useTranslation();
  const { data: eventsData } = useEvents(
    { church_id: props.churchId, per_page: 100 },
    { enabled: props.type === "replaced_by_event" && Boolean(props.churchId) },
  );

  const sortedEvents = useMemo(() => {
    const list = eventsData?.data ?? [];
    if (!props.exceptionDate) return list;
    return [...list].sort((a, b) => {
      const aMatch = a.attributes.start_date?.startsWith(props.exceptionDate) ? 0 : 1;
      const bMatch = b.attributes.start_date?.startsWith(props.exceptionDate) ? 0 : 1;
      return aMatch - bMatch;
    });
  }, [eventsData?.data, props.exceptionDate]);

  return (
    <div className="space-y-3">
      {props.type === "replaced_by_event" && (
        <Field>
          <FieldLabel>{t("services.exceptions.form.replacement_event_label")}</FieldLabel>
          <Select value={props.replacementEventId ? String(props.replacementEventId) : ""} onValueChange={(v) => props.onReplacementEventChange(v ? Number(v) : null)}>
            <SelectTrigger className="w-full"><SelectValue placeholder={t("services.exceptions.form.replacement_event_placeholder")} /></SelectTrigger>
            <SelectContent>
              {sortedEvents.map((ev) => (
                <SelectItem key={ev.id} value={String(ev.id)}>{ev.attributes.title} ({ev.attributes.start_date?.slice(0, 10)})</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
      )}
      {props.type === "rescheduled" && (
        <div className="grid grid-cols-2 gap-3">
          <Field><FieldLabel>{t("services.exceptions.form.override_start_time")}</FieldLabel><Input type="time" step="1" value={props.overrideStartTime} onChange={(e) => props.onOverrideStartTimeChange(e.target.value)} required /></Field>
          <Field><FieldLabel>{t("services.exceptions.form.override_end_time")}</FieldLabel><Input type="time" step="1" value={props.overrideEndTime} onChange={(e) => props.onOverrideEndTimeChange(e.target.value)} /></Field>
        </div>
      )}
      <div className="flex items-center justify-between rounded-lg border p-3">
        <div className="text-xs">
          <p className="font-medium">{t("services.exceptions.form.suppress_reminders_title")}</p>
          <p className="text-muted-foreground">{t("services.exceptions.form.suppress_reminders_desc")}</p>
        </div>
        <Switch checked={props.suppressReminders} onCheckedChange={props.onSuppressRemindersChange} />
      </div>
      <Field><FieldLabel>{t("services.exceptions.form.reason_label")}</FieldLabel><Input placeholder={t("services.exceptions.form.reason_placeholder")} value={props.reason} onChange={(e) => props.onReasonChange(e.target.value)} /></Field>
      <Field><FieldLabel>{t("services.exceptions.form.notes_label")}</FieldLabel><Textarea rows={2} className="resize-none" placeholder={t("services.exceptions.form.notes_placeholder")} value={props.notes} onChange={(e) => props.onNotesChange(e.target.value)} /></Field>
    </div>
  );
}

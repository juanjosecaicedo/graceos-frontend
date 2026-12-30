"use client";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import MemberComboboxField from "@/components/member-field";
import { useTranslation } from "@/context/i18n-context";
import { CreatePastoralVisitData } from "../types";
import { PastoralVisitFormValues, createPastoralVisitSchema } from "../validations";

const TYPES = ["home_visit", "hospital", "phone_call", "counseling"] as const;
const REASONS = ["absence_alert", "new_member", "illness", "bereavement", "requested", "other"] as const;

export function PastoralVisitForm({ isPending, defaultMemberId = 0, onCancel, onSubmit }: {
  isPending: boolean; defaultMemberId?: number; onCancel: () => void; onSubmit: (d: CreatePastoralVisitData) => Promise<void>;
}) {
  const { t } = useTranslation();
  const form = useForm<PastoralVisitFormValues>({
    resolver: zodResolver(createPastoralVisitSchema(t)),
    defaultValues: { member_id: defaultMemberId, visit_type: "home_visit", reason: "requested", scheduled_at: "", notes: "" },
  });

  return (
    <form onSubmit={form.handleSubmit((v) => onSubmit({ ...v, scheduled_at: v.scheduled_at || undefined }))} className="space-y-5">
      <FieldGroup className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Controller control={form.control} name="member_id" render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid} className="md:col-span-2"><FieldLabel>{t("pastoral_visits.form.member_label")} *</FieldLabel>
            <MemberComboboxField id={field.name} type="openField" value={field.value || null} onChange={(id) => field.onChange(id ?? 0)} placeholder={t("pastoral_visits.form.member_placeholder")} />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )} />
        <Controller control={form.control} name="visit_type" render={({ field }) => (
          <Field><FieldLabel>{t("pastoral_visits.form.type_label")}</FieldLabel>
            <Select value={field.value} onValueChange={field.onChange}><SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{TYPES.map((x) => <SelectItem key={x} value={x}>{t(`pastoral_visits.types.${x}`)}</SelectItem>)}</SelectContent></Select>
          </Field>
        )} />
        <Controller control={form.control} name="reason" render={({ field }) => (
          <Field><FieldLabel>{t("pastoral_visits.form.reason_label")}</FieldLabel>
            <Select value={field.value} onValueChange={field.onChange}><SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{REASONS.map((x) => <SelectItem key={x} value={x}>{t(`pastoral_visits.reasons.${x}`)}</SelectItem>)}</SelectContent></Select>
          </Field>
        )} />
        <Controller control={form.control} name="assigned_member_id" render={({ field }) => (
          <Field><FieldLabel>{t("pastoral_visits.form.assigned_label")}</FieldLabel>
            <MemberComboboxField id={field.name} type="openField" value={field.value ?? null} onChange={(id) => field.onChange(id ?? undefined)} placeholder={t("pastoral_visits.form.assigned_placeholder")} />
          </Field>
        )} />
        <Controller control={form.control} name="scheduled_at" render={({ field }) => (
          <Field><FieldLabel>{t("pastoral_visits.form.scheduled_label")}</FieldLabel><Input type="datetime-local" {...field} /></Field>
        )} />
        <Controller control={form.control} name="notes" render={({ field }) => (
          <Field className="md:col-span-2"><FieldLabel>{t("pastoral_visits.form.notes_label")}</FieldLabel><Textarea {...field} rows={3} /></Field>
        )} />
      </FieldGroup>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>{t("common.cancel")}</Button>
        <Button type="submit" disabled={isPending}>{t("pastoral_visits.form.submit_create")}</Button>
      </div>
    </form>
  );
}

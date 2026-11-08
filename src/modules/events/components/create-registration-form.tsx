"use client";

import { useMemo } from "react";
import { useForm, Controller, Resolver, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { getCreateRegistrationSchema, CreateRegistrationFormData } from "@/modules/events/validations";
import { useEventRegistrationMutations } from "@/modules/events/hooks/useEventRegistrationMutations";
import { useEvents } from "@/modules/events/hooks/useEvents";
import { useMembers } from "@/modules/members/hooks/useMembersQueries";
import { CreateRegistrationGuestFields } from "@/modules/events/components/create-registration-guest-fields";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";

export function CreateRegistrationForm({ defaultEventId, onSuccess }: { defaultEventId?: string; onSuccess: () => void }) {
  const { t } = useTranslation();
  const { createRegistration } = useEventRegistrationMutations();
  const { data: eventsData } = useEvents({ per_page: 100 });
  const { data: membersData } = useMembers({ perPage: 200 });
  const schema = useMemo(() => getCreateRegistrationSchema(t), [t]);

  const form = useForm<CreateRegistrationFormData>({
    resolver: zodResolver(schema) as Resolver<CreateRegistrationFormData>,
    defaultValues: { event_id: defaultEventId ? Number(defaultEventId) : 0, registrant_type: "member", notes: "" },
  });

  const registrantType = useWatch({ control: form.control, name: "registrant_type" });
  const events = eventsData?.data ?? [];
  const members = membersData?.data ?? [];

  const onSubmit = async (v: CreateRegistrationFormData) => {
    const isGuest = v.registrant_type === "guest";
    await createRegistration.mutateAsync({
      event_id: v.event_id, registrant_type: v.registrant_type, member_id: isGuest ? null : v.member_id,
      guest_name: isGuest ? v.guest_name : undefined, guest_email: isGuest && v.guest_email ? v.guest_email : undefined,
      guest_phone: isGuest && v.guest_phone ? v.guest_phone : undefined,
      guest_document_id: isGuest && v.guest_document_id ? v.guest_document_id : undefined, notes: v.notes || undefined,
    });
    onSuccess();
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      {!defaultEventId && (
        <Controller control={form.control} name="event_id" render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel>{t("events.registrations.form.event_label")}</FieldLabel>
            <Select value={field.value ? String(field.value) : ""} onValueChange={(val) => field.onChange(Number(val))}>
              <SelectTrigger aria-invalid={fieldState.invalid}><SelectValue placeholder={t("events.registrations.form.event_placeholder")} /></SelectTrigger>
              <SelectContent>{events.map((ev) => <SelectItem key={ev.id} value={String(ev.id)}>{ev.attributes.title}</SelectItem>)}</SelectContent>
            </Select>
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )} />
      )}
      <Controller control={form.control} name="registrant_type" render={({ field }) => (
        <Field>
          <FieldLabel>{t("events.registrations.form.registrant_type_label")}</FieldLabel>
          <Select value={field.value} onValueChange={(val) => field.onChange(val as "member" | "guest")}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="member">{t("events.registrations.registrant_member_single")}</SelectItem>
              <SelectItem value="guest">{t("events.registrations.registrant_guest_single")}</SelectItem>
            </SelectContent>
          </Select>
        </Field>
      )} />
      {registrantType === "member" ? (
        <Controller control={form.control} name="member_id" render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel>{t("events.registrations.form.member_label")}</FieldLabel>
            <Select value={field.value ? String(field.value) : ""} onValueChange={(val) => field.onChange(Number(val))}>
              <SelectTrigger aria-invalid={fieldState.invalid}><SelectValue placeholder={t("events.registrations.form.member_placeholder")} /></SelectTrigger>
              <SelectContent>{members.map((m) => <SelectItem key={m.id} value={String(m.id)}>{m.attributes.first_name} {m.attributes.last_name}</SelectItem>)}</SelectContent>
            </Select>
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )} />
      ) : (
        <CreateRegistrationGuestFields control={form.control} />
      )}
      <Controller control={form.control} name="notes" render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel>{t("events.registrations.form.notes_label")}</FieldLabel>
          <Textarea rows={2} {...field} value={field.value ?? ""} />
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )} />
      <Button type="submit" disabled={createRegistration.isPending} className="w-full">
        {createRegistration.isPending ? t("common.saving") : t("events.registrations.form.submit")}
      </Button>
    </form>
  );
}
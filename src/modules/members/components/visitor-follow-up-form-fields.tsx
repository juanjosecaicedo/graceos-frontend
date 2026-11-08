"use client";

import { Controller, UseFormReturn } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import MemberComboboxField from "@/components/member-field";
import { useTranslation } from "@/context/i18n-context";
import type { VisitorFollowUpFormValues } from "../validations/visitorValidation";

export function VisitorFollowUpFormFields({
  form,
  churchId,
}: {
  form: UseFormReturn<VisitorFollowUpFormValues>;
  churchId?: number | null;
}) {
  const { t } = useTranslation();
  const errors = form.formState.errors;

  return (
    <>
      <Controller
        control={form.control}
        name="followed_by"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor="followed_by">{t("members.visitors.follow_ups.form.followed_by")}</FieldLabel>
            <MemberComboboxField
              type="openField"
              id="followed_by"
              aria-invalid={fieldState.invalid}
              value={field.value || undefined}
              onChange={(val) => field.onChange(val ?? 0)}
              filterChurchId={churchId ?? undefined}
              placeholder={t("members.visitors.follow_ups.form.followed_by_placeholder")}
            />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
      <div className="grid grid-cols-2 gap-3">
        <Field data-invalid={!!errors.followup_date}>
          <FieldLabel htmlFor="followup_date">{t("members.visitors.follow_ups.form.followup_date")}</FieldLabel>
          <Input id="followup_date" type="date" {...form.register("followup_date")} aria-invalid={!!errors.followup_date} />
          {errors.followup_date && <FieldError errors={[errors.followup_date]} />}
        </Field>
        <Field data-invalid={!!errors.next_followup_date}>
          <FieldLabel htmlFor="next_followup_date">{t("members.visitors.follow_ups.form.next_followup_date")}</FieldLabel>
          <Input id="next_followup_date" type="date" {...form.register("next_followup_date")} aria-invalid={!!errors.next_followup_date} />
        </Field>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Controller control={form.control} name="method" render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor="method">{t("members.visitors.follow_ups.form.method")}</FieldLabel>
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger id="method" aria-invalid={fieldState.invalid}><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="phone_call">{t("members.visitors.follow_ups.method.phone_call")}</SelectItem>
                <SelectItem value="whatsapp">{t("members.visitors.follow_ups.method.whatsapp")}</SelectItem>
                <SelectItem value="visit">{t("members.visitors.follow_ups.method.visit")}</SelectItem>
                <SelectItem value="email">{t("members.visitors.follow_ups.method.email")}</SelectItem>
                <SelectItem value="in_person">{t("members.visitors.follow_ups.method.in_person")}</SelectItem>
              </SelectContent>
            </Select>
          </Field>
        )} />
        <Controller control={form.control} name="outcome" render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor="outcome">{t("members.visitors.follow_ups.form.outcome")}</FieldLabel>
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger id="outcome" aria-invalid={fieldState.invalid}><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="no_answer">{t("members.visitors.follow_ups.outcome.no_answer")}</SelectItem>
                <SelectItem value="interested">{t("members.visitors.follow_ups.outcome.interested")}</SelectItem>
                <SelectItem value="not_interested">{t("members.visitors.follow_ups.outcome.not_interested")}</SelectItem>
                <SelectItem value="will_return">{t("members.visitors.follow_ups.outcome.will_return")}</SelectItem>
                <SelectItem value="converted">{t("members.visitors.follow_ups.outcome.converted")}</SelectItem>
              </SelectContent>
            </Select>
          </Field>
        )} />
      </div>
      <Field data-invalid={!!errors.notes}>
        <FieldLabel htmlFor="notes">{t("members.visitors.follow_ups.form.notes")}</FieldLabel>
        <Textarea id="notes" {...form.register("notes")} rows={3} placeholder={t("members.visitors.follow_ups.form.notes_placeholder")} />
      </Field>
    </>
  );
}


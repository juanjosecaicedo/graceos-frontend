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
import { CreatePrayerRequestData } from "../types";
import { CreatePrayerRequestFormValues, createPrayerRequestSchema } from "../validations";

interface Props {
  isPending: boolean;
  onCancel: () => void;
  onSubmit: (data: CreatePrayerRequestData) => Promise<void>;
}

export function PrayerRequestForm({ isPending, onCancel, onSubmit }: Props) {
  const { t } = useTranslation();
  const schema = createPrayerRequestSchema(t);

  const form = useForm<CreatePrayerRequestFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { member_id: 0, title: "", description: "", visibility: "public" },
  });

  const handleSubmit = form.handleSubmit(async (values) => {
    await onSubmit(values);
  });

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <FieldGroup>
        <Controller
          control={form.control} name="member_id"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel>{t("prayer_requests.form.member_label")} *</FieldLabel>
              <MemberComboboxField
                id={field.name} type="openField" value={field.value || null}
                onChange={(id) => field.onChange(id ?? 0)}
                placeholder={t("prayer_requests.form.member_placeholder")}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          control={form.control} name="title"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel>{t("prayer_requests.form.title_label")} *</FieldLabel>
              <Input {...field} placeholder={t("prayer_requests.form.title_placeholder")} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          control={form.control} name="visibility"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel>{t("prayer_requests.form.visibility_label")}</FieldLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="public">{t("prayer_requests.visibility.public")}</SelectItem>
                  <SelectItem value="anonymous">{t("prayer_requests.visibility.anonymous")}</SelectItem>
                  <SelectItem value="pastoral_only">{t("prayer_requests.visibility.pastoral_only")}</SelectItem>
                </SelectContent>
              </Select>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          control={form.control} name="description"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel>{t("prayer_requests.form.description_label")} *</FieldLabel>
              <Textarea {...field} rows={5} placeholder={t("prayer_requests.form.description_placeholder")} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </FieldGroup>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>{t("common.cancel")}</Button>
        <Button type="submit" disabled={isPending}>{t("prayer_requests.form.submit_create")}</Button>
      </div>
    </form>
  );
}

"use client";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import MemberComboboxField from "@/components/member-field";
import { useTranslation } from "@/context/i18n-context";
import { CreateSmallGroupData, SmallGroupResource } from "../types";
import { SmallGroupFormValues, createSmallGroupSchema } from "../validations";

const CATEGORIES = ["general", "youth", "couples", "men", "women", "kids"] as const;
const DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"] as const;

export function SmallGroupForm({ initialData, isPending, onCancel, onSubmit }: {
  initialData?: SmallGroupResource; isPending: boolean; onCancel: () => void; onSubmit: (d: CreateSmallGroupData) => Promise<void>;
}) {
  const { t } = useTranslation();
  const a = initialData?.attributes;
  const form = useForm<SmallGroupFormValues>({
    resolver: zodResolver(createSmallGroupSchema(t)),
    defaultValues: {
      name: a?.name ?? "", description: a?.description ?? "", category: a?.category ?? "general",
      meeting_day: a?.meeting_day ?? undefined, meeting_time: a?.meeting_time ?? "", address: a?.address ?? "",
      capacity: a?.capacity ?? undefined, leader_member_id: a?.leader_member_id ?? undefined,
      is_open: a?.is_open ?? true, status: a?.status ?? "active",
    },
  });

  return (
    <form onSubmit={form.handleSubmit((v) => onSubmit(v))} className="space-y-5">
      <FieldGroup className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Controller control={form.control} name="name" render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid} className="md:col-span-2">
            <FieldLabel>{t("small_groups.form.name_label")} *</FieldLabel>
            <Input {...field} placeholder={t("small_groups.form.name_placeholder")} />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )} />
        <Controller control={form.control} name="category" render={({ field }) => (
          <Field><FieldLabel>{t("small_groups.form.category_label")}</FieldLabel>
            <Select value={field.value} onValueChange={field.onChange}><SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{CATEGORIES.map((c) => <SelectItem key={c} value={c}>{t(`small_groups.categories.${c}`)}</SelectItem>)}</SelectContent>
            </Select>
          </Field>
        )} />
        <Controller control={form.control} name="status" render={({ field }) => (
          <Field><FieldLabel>{t("small_groups.form.status_label")}</FieldLabel>
            <Select value={field.value} onValueChange={field.onChange}><SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="active">{t("small_groups.status.active")}</SelectItem><SelectItem value="inactive">{t("small_groups.status.inactive")}</SelectItem></SelectContent>
            </Select>
          </Field>
        )} />
        <Controller control={form.control} name="meeting_day" render={({ field }) => (
          <Field><FieldLabel>{t("small_groups.form.day_label")}</FieldLabel>
            <Select value={field.value ?? ""} onValueChange={(v) => field.onChange(v || undefined)}><SelectTrigger><SelectValue placeholder={t("small_groups.form.day_placeholder")} /></SelectTrigger>
              <SelectContent>{DAYS.map((d) => <SelectItem key={d} value={d}>{t(`small_groups.days.${d}`)}</SelectItem>)}</SelectContent>
            </Select>
          </Field>
        )} />
        <Controller control={form.control} name="meeting_time" render={({ field }) => (
          <Field><FieldLabel>{t("small_groups.form.time_label")}</FieldLabel><Input {...field} placeholder="19:00" /></Field>
        )} />
        <Controller control={form.control} name="leader_member_id" render={({ field }) => (
          <Field><FieldLabel>{t("small_groups.form.leader_label")}</FieldLabel>
            <MemberComboboxField id={field.name} type="openField" value={field.value ?? null} onChange={(id) => field.onChange(id ?? undefined)} placeholder={t("small_groups.form.leader_placeholder")} />
          </Field>
        )} />
        <Controller control={form.control} name="capacity" render={({ field }) => (
          <Field><FieldLabel>{t("small_groups.form.capacity_label")}</FieldLabel>
            <Input type="number" value={field.value ?? ""} onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : undefined)} />
          </Field>
        )} />
        <Controller control={form.control} name="address" render={({ field }) => (
          <Field className="md:col-span-2"><FieldLabel>{t("small_groups.form.address_label")}</FieldLabel><Input {...field} /></Field>
        )} />
        <Controller control={form.control} name="description" render={({ field }) => (
          <Field className="md:col-span-2"><FieldLabel>{t("small_groups.form.description_label")}</FieldLabel><Textarea {...field} rows={3} /></Field>
        )} />
        <Controller control={form.control} name="is_open" render={({ field }) => (
          <Field className="flex flex-row items-center justify-between rounded-lg border p-3 md:col-span-2">
            <FieldLabel htmlFor={field.name}>{t("small_groups.form.is_open_label")}</FieldLabel>
            <Switch id={field.name} checked={field.value} onCheckedChange={field.onChange} />
          </Field>
        )} />
      </FieldGroup>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>{t("common.cancel")}</Button>
        <Button type="submit" disabled={isPending}>{initialData ? t("small_groups.form.submit_update") : t("small_groups.form.submit_create")}</Button>
      </div>
    </form>
  );
}

"use client";

import { Controller, UseFormReturn } from "react-hook-form";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import MemberComboboxField from "@/components/member-field";
import { AppointmentFormValues } from "@/modules/appointments/validations";
import { AppointmentCategoryResource } from "@/modules/appointments/types";

interface Props {
  form: UseFormReturn<AppointmentFormValues>;
  categories: AppointmentCategoryResource[];
  assignees: Array<{ id: number; first_name: string; last_name: string; is_pastor?: boolean }>;
  categoriesLoading: boolean;
  assigneesLoading: boolean;
  t: (key: string) => string;
}

export function AppointmentFormPartyFields({
  form, categories, assignees, categoriesLoading, assigneesLoading, t,
}: Props) {
  return (
    <>
      <Controller
        control={form.control}
        name="member_id"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid} className="md:col-span-2">
            <FieldLabel htmlFor={field.name}>{t("appointments.form.member_label")} *</FieldLabel>
            <MemberComboboxField
              id={field.name}
              type="openField"
              value={field.value || null}
              onChange={(id) => field.onChange(id ?? 0)}
              placeholder={t("appointments.form.member_placeholder")}
            />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      <Controller
        control={form.control}
        name="appointment_category_id"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>{t("appointments.form.category_label")}</FieldLabel>
            <Select
              value={field.value ? String(field.value) : "none"}
              onValueChange={(v) => field.onChange(v === "none" ? undefined : Number(v))}
              disabled={categoriesLoading}
            >
              <SelectTrigger id={field.name}><SelectValue placeholder={t("appointments.form.category_none")} /></SelectTrigger>
              <SelectContent>
                <SelectItem value="none">{t("appointments.form.category_none")}</SelectItem>
                {categories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cat.attributes.color }} />
                      {cat.attributes.name}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      <Controller
        control={form.control}
        name="assignee_id"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>{t("appointments.form.assignee_optional")}</FieldLabel>
            <Select
              value={field.value ? String(field.value) : "none"}
              onValueChange={(v) => field.onChange(v === "none" ? undefined : Number(v))}
              disabled={assigneesLoading}
            >
              <SelectTrigger id={field.name}><SelectValue placeholder={t("appointments.form.assignee_none")} /></SelectTrigger>
              <SelectContent>
                <SelectItem value="none">{t("appointments.form.assignee_none")}</SelectItem>
                {assignees.map((a) => (
                  <SelectItem key={a.id} value={String(a.id)}>
                    {`${a.first_name} ${a.last_name}`}{a.is_pastor && <span className="ml-1 text-xs text-muted-foreground">(Pastor)</span>}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
    </>
  );
}

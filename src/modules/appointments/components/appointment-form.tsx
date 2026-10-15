"use client";

import { useMemo } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Loader2, MapPin, Video } from "lucide-react";
import MemberComboboxField from "@/components/member-field";
import {
  useAppointmentCategories,
  useAvailableAssignees,
} from "../hooks/useAppointmentsQueries";
import {
  CreateAppointmentData,
  AppointmentResource,
} from "@/modules/appointments/types";
import { useTranslation } from "@/context/i18n-context";
import {
  createAppointmentSchema,
  AppointmentFormValues,
} from "@/modules/appointments/validations";

interface AppointmentFormProps {
  initialData?: AppointmentResource;
  onSubmit: (data: CreateAppointmentData) => Promise<void>;
  onCancel: () => void;
  isPending: boolean;
}

export function AppointmentForm({
  initialData,
  onSubmit,
  onCancel,
  isPending,
}: AppointmentFormProps) {
  const attrs = initialData?.attributes;
  const { t } = useTranslation();

  const schema = useMemo(() => createAppointmentSchema(t), [t]);

  const form = useForm<AppointmentFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      member_id: attrs?.member_id ?? 0,
      type: attrs?.type ?? "in_person",
      scheduled_at: attrs?.scheduled_at?.replace(" ", "T").slice(0, 16) ?? "",
      notes: attrs?.notes ?? "",
      location: attrs?.location ?? "",
      meeting_link: attrs?.meeting_link ?? "",
      appointment_category_id: attrs?.appointment_category_id ?? undefined,
      assignee_id: attrs?.assignee_id ?? undefined,
    },
  });

  const watchType = useWatch({ control: form.control, name: "type" });

  const { data: categoriesData, isLoading: categoriesLoading } =
    useAppointmentCategories({});
  const { data: assigneesData, isLoading: assigneesLoading } =
    useAvailableAssignees();

  const handleSubmit = form.handleSubmit(async (values) => {
    const payload: CreateAppointmentData = {
      ...values,
      scheduled_at: values.scheduled_at.replace("T", " ") + ":00",
      location: values.type === "in_person" ? values.location : undefined,
      meeting_link: values.type === "virtual" ? values.meeting_link : undefined,
      notes: values.notes?.trim() || undefined,
    };
    await onSubmit(payload);
  });

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <FieldGroup className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Member */}
        <Controller
          control={form.control}
          name="member_id"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid} className="md:col-span-2">
              <FieldLabel htmlFor={field.name}>
                {t("appointments.form.member_label")} *
              </FieldLabel>
              <MemberComboboxField
                id={field.name}
                aria-invalid={fieldState.invalid}
                type="openField"
                value={field.value || null}
                onChange={(id) => field.onChange(id ?? 0)}
                placeholder={t("appointments.form.member_placeholder")}
              />
              {fieldState.invalid && (
                <FieldError errors={[fieldState.error]} />
              )}
            </Field>
          )}
        />

        {/* Category */}
        <Controller
          control={form.control}
          name="appointment_category_id"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>
                {t("appointments.form.category_label")}
              </FieldLabel>
              <Select
                value={field.value ? String(field.value) : "none"}
                onValueChange={(v) =>
                  field.onChange(v === "none" ? undefined : Number(v))
                }
                disabled={categoriesLoading}
              >
                <SelectTrigger id={field.name} aria-invalid={fieldState.invalid}>
                  <SelectValue
                    placeholder={t("appointments.form.category_none")}
                  />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">
                    {t("appointments.form.category_none")}
                  </SelectItem>
                  {categoriesData?.data.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id}>
                      <div className="flex items-center gap-2">
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: cat.attributes.color }}
                        />
                        {cat.attributes.name}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {fieldState.invalid && (
                <FieldError errors={[fieldState.error]} />
              )}
            </Field>
          )}
        />

        {/* Assignee */}
        <Controller
          control={form.control}
          name="assignee_id"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>
                {t("appointments.form.assignee_optional")}
              </FieldLabel>
              <Select
                value={field.value ? String(field.value) : "none"}
                onValueChange={(v) =>
                  field.onChange(v === "none" ? undefined : Number(v))
                }
                disabled={assigneesLoading}
              >
                <SelectTrigger id={field.name} aria-invalid={fieldState.invalid}>
                  <SelectValue
                    placeholder={t("appointments.form.assignee_none")}
                  />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">
                    {t("appointments.form.assignee_none")}
                  </SelectItem>
                  {assigneesData?.data.map((a) => (
                    <SelectItem key={a.id} value={String(a.id)}>
                      {`${a.first_name} ${a.last_name}`}
                      {a.is_pastor && (
                        <span className="ml-1 text-xs text-muted-foreground">
                          (Pastor)
                        </span>
                      )}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {fieldState.invalid && (
                <FieldError errors={[fieldState.error]} />
              )}
            </Field>
          )}
        />

        {/* Type */}
        <Controller
          control={form.control}
          name="type"
          render={({ field, fieldState }) => (
            <FieldSet data-invalid={fieldState.invalid} className="gap-2 md:col-span-2">
              <FieldLegend variant="label" className="mb-1">
                {t("appointments.form.type_label")} *
              </FieldLegend>
              <RadioGroup
                id={field.name}
                value={field.value}
                onValueChange={field.onChange}
                className="flex gap-4"
                aria-invalid={fieldState.invalid}
              >
                <Field orientation="horizontal" className="w-auto items-center gap-2">
                  <RadioGroupItem value="in_person" id="type-in-person" />
                  <FieldLabel
                    htmlFor="type-in-person"
                    className="flex items-center gap-1.5 cursor-pointer font-normal"
                  >
                    <MapPin className="h-4 w-4 text-purple-500" />
                    {t("appointments.form.type_in_person")}
                  </FieldLabel>
                </Field>
                <Field orientation="horizontal" className="w-auto items-center gap-2">
                  <RadioGroupItem value="virtual" id="type-virtual" />
                  <FieldLabel
                    htmlFor="type-virtual"
                    className="flex items-center gap-1.5 cursor-pointer font-normal"
                  >
                    <Video className="h-4 w-4 text-cyan-500" />
                    {t("appointments.form.type_virtual")}
                  </FieldLabel>
                </Field>
              </RadioGroup>
              {fieldState.invalid && (
                <FieldError errors={[fieldState.error]} />
              )}
            </FieldSet>
          )}
        />

        {/* Scheduled at */}
        <Controller
          control={form.control}
          name="scheduled_at"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>
                {t("appointments.form.scheduled_at_label")} *
              </FieldLabel>
              <Input
                {...field}
                id={field.name}
                type="datetime-local"
                aria-invalid={fieldState.invalid}
              />
              {fieldState.invalid && (
                <FieldError errors={[fieldState.error]} />
              )}
            </Field>
          )}
        />

        {/* Location (in_person) */}
        {watchType === "in_person" && (
          <Controller
            control={form.control}
            name="location"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>
                  {t("appointments.form.location_label")} *
                </FieldLabel>
                <Input
                  {...field}
                  id={field.name}
                  placeholder={t("appointments.form.location_placeholder")}
                  aria-invalid={fieldState.invalid}
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
        )}

        {/* Meeting link (virtual) */}
        {watchType === "virtual" && (
          <Controller
            control={form.control}
            name="meeting_link"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>
                  {t("appointments.form.meeting_link_label")} *
                </FieldLabel>
                <Input
                  {...field}
                  id={field.name}
                  type="url"
                  placeholder={t("appointments.form.meeting_link_placeholder")}
                  aria-invalid={fieldState.invalid}
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
        )}

        {/* Notes */}
        <Controller
          control={form.control}
          name="notes"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid} className="md:col-span-2">
              <FieldLabel htmlFor={field.name}>
                {t("appointments.form.notes_label")}
              </FieldLabel>
              <Textarea
                {...field}
                id={field.name}
                placeholder={t("appointments.form.notes_placeholder")}
                rows={4}
                aria-invalid={fieldState.invalid}
              />
              {fieldState.invalid && (
                <FieldError errors={[fieldState.error]} />
              )}
            </Field>
          )}
        />
      </FieldGroup>

      <div className="flex gap-3 justify-end pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isPending}
        >
          {t("appointments.form.cancel")}
        </Button>
        <Button type="submit" disabled={isPending}>
          {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {initialData
            ? t("appointments.form.update_button")
            : t("appointments.form.create_button")}
        </Button>
      </div>
    </form>
  );
}

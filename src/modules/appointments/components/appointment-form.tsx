"use client";

import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FieldGroup } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { useAppointmentCategories, useAvailableAssignees } from "../hooks/useAppointmentsQueries";
import { CreateAppointmentData, AppointmentResource } from "@/modules/appointments/types";
import { useTranslation } from "@/context/i18n-context";
import { createAppointmentSchema, AppointmentFormValues } from "@/modules/appointments/validations";
import { AppointmentFormPartyFields } from "./appointment-form-party-fields";
import { AppointmentFormScheduleFields } from "./appointment-form-schedule-fields";

interface AppointmentFormProps {
  initialData?: AppointmentResource;
  onSubmit: (data: CreateAppointmentData) => Promise<void>;
  onCancel: () => void;
  isPending: boolean;
}

export function AppointmentForm({ initialData, onSubmit, onCancel, isPending }: AppointmentFormProps) {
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

  const { data: categoriesData, isLoading: categoriesLoading } = useAppointmentCategories({});
  const { data: assigneesData, isLoading: assigneesLoading } = useAvailableAssignees();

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
        <AppointmentFormPartyFields
          form={form} categories={categoriesData?.data ?? []} assignees={assigneesData?.data ?? []}
          categoriesLoading={categoriesLoading} assigneesLoading={assigneesLoading} t={t}
        />
        <AppointmentFormScheduleFields form={form} t={t} />
      </FieldGroup>

      <div className="flex gap-3 justify-end pt-2">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isPending}>
          {t("appointments.form.cancel")}
        </Button>
        <Button type="submit" disabled={isPending}>
          {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {initialData ? t("appointments.form.update_button") : t("appointments.form.create_button")}
        </Button>
      </div>
    </form>
  );
}

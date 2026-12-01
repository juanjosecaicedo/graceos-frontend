"use client";

import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { useTranslation } from "@/context/i18n-context";
import { UseFormReturn } from "react-hook-form";
import { appointmentPublicFormSchema, AppointmentPublicFormData } from "./appointment-public-schema";
import { AppointmentPublicTypeFields } from "./appointment-public-type-fields";
import { AppointmentPublicDetailsFields } from "./appointment-public-details-fields";

export { appointmentPublicFormSchema };

interface AppointmentPublicFormProps {
  form: UseFormReturn<AppointmentPublicFormData>;
  member_id: string | number;
  onSubmit?: (data: AppointmentPublicFormData) => void;
  isSubmitting?: boolean;
}

export default function AppointmentPublicForm({
  form,
  member_id,
  onSubmit,
  isSubmitting = false,
}: AppointmentPublicFormProps) {
  const { t } = useTranslation();

  const handleSubmit = (data: AppointmentPublicFormData) => {
    const payload = { ...data, member_id: data.member_id || member_id };
    if (onSubmit) onSubmit(payload);
  };

  return (
    <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
      <FieldGroup className="space-y-6">
        <AppointmentPublicTypeFields form={form} t={t} />
        <AppointmentPublicDetailsFields form={form} t={t} />

        <Button type="submit" disabled={isSubmitting} className="w-full">
          {isSubmitting ? t("common.saving") : t("appointments.form.submit")}
        </Button>
      </FieldGroup>
    </form>
  );
}

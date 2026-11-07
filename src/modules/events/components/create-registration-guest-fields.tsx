"use client";

import { Control, Controller } from "react-hook-form";
import { CreateRegistrationFormData } from "@/modules/events/validations";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useTranslation } from "@/context/i18n-context";

export function CreateRegistrationGuestFields({
  control,
}: {
  control: Control<CreateRegistrationFormData>;
}) {
  const { t } = useTranslation();

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <Controller
        control={control}
        name="guest_name"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid} className="sm:col-span-2">
            <FieldLabel htmlFor="reg_guest_name">{t("events.registrations.form.guest_name")}</FieldLabel>
            <Input id="reg_guest_name" placeholder={t("events.registrations.form.guest_name_placeholder")} aria-invalid={fieldState.invalid} {...field} value={field.value ?? ""} />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
      <Controller
        control={control}
        name="guest_document_id"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor="reg_guest_doc">{t("events.registrations.form.guest_document")}</FieldLabel>
            <Input id="reg_guest_doc" aria-invalid={fieldState.invalid} {...field} value={field.value ?? ""} />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
      <Controller
        control={control}
        name="guest_phone"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor="reg_guest_phone">{t("events.registrations.form.guest_phone")}</FieldLabel>
            <Input id="reg_guest_phone" aria-invalid={fieldState.invalid} {...field} value={field.value ?? ""} />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
      <Controller
        control={control}
        name="guest_email"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid} className="sm:col-span-2">
            <FieldLabel htmlFor="reg_guest_email">{t("events.registrations.form.guest_email")}</FieldLabel>
            <Input id="reg_guest_email" type="email" aria-invalid={fieldState.invalid} {...field} value={field.value ?? ""} />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
    </div>
  );
}


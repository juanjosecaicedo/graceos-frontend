"use client";

import { Controller, type Control } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { PhoneInput } from "@/components/ui/phone-input";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { useTranslation } from "@/context/i18n-context";
import type { UserFormData } from "@/modules/users/validations";

interface Props {
  control: Control<UserFormData>;
}

export function UserBasicFields({ control }: Props) {
  const { t } = useTranslation();

  return (
    <>
      <Controller
        control={control}
        name="name"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>{t("users.form.first_name")}</FieldLabel>
            <Input
              id={field.name}
              aria-invalid={fieldState.invalid}
              placeholder={t("users.form.first_name_placeholder")}
              {...field}
            />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Controller
          control={control}
          name="email"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("users.form.email")}</FieldLabel>
              <Input
                id={field.name}
                type="email"
                aria-invalid={fieldState.invalid}
                placeholder={t("users.form.email_placeholder")}
                {...field}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          control={control}
          name="phone"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("users.form.phone")}</FieldLabel>
              <PhoneInput
                id={field.name}
                aria-invalid={fieldState.invalid}
                defaultCountry="CO"
                placeholder="+57 300 123 4567"
                value={field.value || ""}
                onChange={(val) => field.onChange(val || "")}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </div>
    </>
  );
}


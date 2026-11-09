"use client";

import { Controller, type Control } from "react-hook-form";
import { Textarea } from "@/components/ui/textarea";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { ColorSelectField } from "@/components/forms/ColorSelectField";
import { useTranslation } from "@/context/i18n-context";
import type { UserFormData } from "@/modules/users/validations";
import { UserCheckboxFields } from "./user-checkbox-fields";

interface Props {
  control: Control<UserFormData>;
  mode: "create" | "edit";
  isSystemUser?: boolean;
}

export function UserExtraFields({ control, mode, isSystemUser }: Props) {
  const { t } = useTranslation();

  return (
    <>
      <ColorSelectField control={control} name="color" label={t("users.form.color")} onColorChange={() => {}} />

      <Controller
        control={control}
        name="notes"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>{t("users.form.notes")}</FieldLabel>
            <Textarea
              id={field.name}
              aria-invalid={fieldState.invalid}
              placeholder={t("users.form.notes_placeholder")}
              rows={3}
              {...field}
              value={field.value ?? ""}
            />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      <UserCheckboxFields control={control} mode={mode} isSystemUser={isSystemUser} />
    </>
  );
}

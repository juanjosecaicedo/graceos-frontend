"use client";

import { useId } from "react";
import { Controller, type Control, type FieldPath, type FieldValues } from "react-hook-form";
import ChurchCombobox from "@/components/church-field";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { useTranslation } from "@/context/i18n-context";

/** Va de primero: decide qué miembros ven el registro en la app. Empieza con la sede activa. */
export function ChurchField<T extends FieldValues>({ control, name, help, isLocked, onChange }: {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  control: Control<T, unknown, any>;
  name: FieldPath<T>;
  help: string;
  /** Al editar, la iglesia no cambia. */
  isLocked: boolean;
  onChange?: () => void;
}) {
  const { t } = useTranslation();
  const id = useId();

  return (
    <Controller control={control} name={name} render={({ field, fieldState: { invalid, error } }) => (
      <Field data-invalid={invalid} className="gap-2 rounded-xl bg-muted p-4">
        <FieldLabel htmlFor={id} className="font-semibold">{t("sermons.form.church_label")}</FieldLabel>
        <ChurchCombobox
          type="openField"
          id={id}
          aria-invalid={invalid}
          value={field.value ?? null}
          placeholder={t("sermons.form.church_placeholder")}
          disabled={isLocked}
          className="h-11 bg-card font-normal"
          onChange={(churchId) => {
            field.onChange(churchId);
            onChange?.();
          }}
        />
        {invalid ? <FieldError errors={[error]} /> : <FieldDescription>{help}</FieldDescription>}
      </Field>
    )} />
  );
}

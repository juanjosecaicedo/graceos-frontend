"use client";

import * as React from "react";
import { Controller, type Control, type FieldValues, type Path, type UseFormReturn } from "react-hook-form";
import { Field, FieldLabel, FieldError } from "@/components/ui/field";
import ChruchComboboxField from "@/components/church-field";

interface ChurchFieldProps<T extends FieldValues> {
  form?: UseFormReturn<T>;
  control?: Control<T>;
  name: Path<T>;
  label?: string;
  placeholder?: string;
  isPublic?: boolean;
  disabled?: boolean;
  id?: string;
  className?: string;
}

export default function ChurchField<T extends FieldValues>({
  form,
  control,
  name,
  label,
  placeholder,
  isPublic,
  disabled,
  id,
  className,
}: ChurchFieldProps<T>) {
  const activeControl = control ?? form?.control;

  return (
    <Controller
      control={activeControl}
      name={name}
      render={({ field, fieldState }) => {
        const inputId = id ?? field.name;
        return (
          <Field data-invalid={fieldState.invalid} className={className}>
            {label && <FieldLabel htmlFor={inputId}>{label}</FieldLabel>}
            <ChruchComboboxField
              type="openField"
              id={inputId}
              aria-invalid={fieldState.invalid}
              value={field.value ? Number(field.value) : undefined}
              onChange={(val) =>
                field.onChange(val !== undefined && val !== null ? Number(val) : undefined)
              }
              placeholder={placeholder ?? label ?? "Seleccionar iglesia"}
              isPublic={isPublic}
              disabled={disabled}
            />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        );
      }}
    />
  );
}

export { ChurchField };

"use client";

import { Control, Controller } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { FinanceFormData } from "../../validations";

type DataicoFieldName =
  | "finance_dataico_config.account_id"
  | "finance_dataico_config.auth_token"
  | "finance_dataico_config.user_email";

interface DataicoInputFieldProps {
  control: Control<FinanceFormData>;
  name: DataicoFieldName;
  label: string;
  placeholder: string;
  type?: string;
}

export function DataicoInputField({
  control,
  name,
  label,
  placeholder,
  type = "text",
}: DataicoInputFieldProps) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={field.name}>{label}</FieldLabel>
          <Input
            id={field.name}
            aria-invalid={fieldState.invalid}
            type={type}
            placeholder={placeholder}
            {...field}
          />
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );
}

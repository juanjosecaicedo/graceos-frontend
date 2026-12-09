"use client";

import { Controller, type Control } from "react-hook-form";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { ChurchSettingsFormData } from "../../validations";

type TextName = "app_name" | "app_email" | "app_phone" | "website_url" | "app_address";

interface Props {
  control: Control<ChurchSettingsFormData>;
  name: TextName;
  label: string;
  placeholder?: string;
  type?: string;
  multiline?: boolean;
}

export function ChurchTextField({ control, name, label, placeholder, type, multiline }: Props) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={field.name}>{label}</FieldLabel>
          {multiline ? (
            <Textarea id={field.name} rows={2} aria-invalid={fieldState.invalid} placeholder={placeholder} {...field} value={field.value ?? ""} />
          ) : (
            <Input id={field.name} type={type} aria-invalid={fieldState.invalid} placeholder={placeholder} {...field} value={field.value ?? ""} />
          )}
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );
}

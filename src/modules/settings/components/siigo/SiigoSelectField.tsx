"use client";

import { Controller, type Control, type Path } from "react-hook-form";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { FinanceFormData } from "../../validations";

interface Option {
  value: string;
  label: string;
}

interface Props {
  control: Control<FinanceFormData>;
  name: Path<FinanceFormData>;
  label: string;
  placeholder: string;
  options: Option[];
  isNumber?: boolean;
  onExtraChange?: () => void;
}

export function SiigoSelectField({ control, name, label, placeholder, options, isNumber = true, onExtraChange }: Props) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={field.name}>{label}</FieldLabel>
          <Select
            onValueChange={(val) => {
              field.onChange(isNumber ? parseInt(val) : val);
              onExtraChange?.();
            }}
            value={field.value?.toString()}
          >
            <SelectTrigger id={field.name} aria-invalid={fieldState.invalid}>
              <SelectValue placeholder={placeholder} />
            </SelectTrigger>
            <SelectContent>
              {options.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );
}

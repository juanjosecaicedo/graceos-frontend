"use client";

import { useId } from "react";
import { Controller, type Control, type FieldPath, type FieldValues } from "react-hook-form";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function SelectField<T extends FieldValues>({ control, name, label, placeholder, options }: {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  control: Control<T, unknown, any>;
  name: FieldPath<T>;
  label: string;
  placeholder?: string;
  options: { value: string; label: string }[];
}) {
  const id = useId();

  return (
    <Controller control={control} name={name} render={({ field, fieldState: { invalid, error } }) => (
      <Field data-invalid={invalid} className="min-w-0 gap-2">
        <FieldLabel htmlFor={id} className="font-semibold">{label}</FieldLabel>
        <Select value={field.value} onValueChange={field.onChange}>
          <SelectTrigger ref={field.ref} id={id} aria-invalid={invalid} className="h-11! w-full bg-card"><SelectValue placeholder={placeholder} /></SelectTrigger>
          <SelectContent>
            {options.map((option) => <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>)}
          </SelectContent>
        </Select>
        {invalid && <FieldError errors={[error]} />}
      </Field>
    )} />
  );
}

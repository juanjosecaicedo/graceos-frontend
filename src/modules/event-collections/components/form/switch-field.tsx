"use client";

import { useId } from "react";
import { Controller, type Control, type FieldPath, type FieldValues } from "react-hook-form";
import { Field, FieldContent, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";

export function SwitchField<T extends FieldValues>({ control, name, label, help }: {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  control: Control<T, unknown, any>;
  name: FieldPath<T>;
  label: string;
  help: string;
}) {
  const id = useId();

  return (
    <Controller control={control} name={name} render={({ field, fieldState: { invalid, error } }) => (
      <Field orientation="horizontal" data-invalid={invalid}>
        <FieldContent>
          <FieldLabel htmlFor={id} className="font-semibold">{label}</FieldLabel>
          {invalid ? <FieldError id={`${id}-note`} errors={[error]} /> : <FieldDescription id={`${id}-note`}>{help}</FieldDescription>}
        </FieldContent>
        <Switch ref={field.ref} id={id} checked={field.value} onCheckedChange={field.onChange} aria-describedby={`${id}-note`} aria-invalid={invalid} />
      </Field>
    )} />
  );
}

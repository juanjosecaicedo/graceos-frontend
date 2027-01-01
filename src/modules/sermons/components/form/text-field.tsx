"use client";

import { useId, type ComponentProps } from "react";
import { Controller, type Control, type FieldPath, type FieldValues } from "react-hook-form";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useTranslation } from "@/context/i18n-context";

interface Props<T extends FieldValues> extends Omit<ComponentProps<"input">, "name" | "form"> {
  // La salida del esquema no importa aquí: el campo solo edita la entrada.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  control: Control<T, unknown, any>;
  name: FieldPath<T>;
  label: string;
  isOptional?: boolean;
  /** Campo de varias líneas. */
  rows?: number;
}

export function TextField<T extends FieldValues>({ control, name, label, isOptional, rows, ...input }: Props<T>) {
  const { t } = useTranslation();
  const id = useId();

  return (
    <Controller control={control} name={name} render={({ field, fieldState: { invalid, error } }) => {
      const aria = { id, "aria-invalid": invalid, "aria-describedby": invalid ? `${id}-error` : undefined };
      return (
        <Field data-invalid={invalid} className="gap-2">
          <FieldLabel htmlFor={id} className="gap-1 font-semibold">
            {label}{isOptional && <span className="font-normal text-muted-foreground">{t("sermons.form.optional")}</span>}
          </FieldLabel>
          {rows
            ? <Textarea {...field} {...aria} rows={rows} placeholder={input.placeholder} className="bg-card" />
            : <Input {...field} {...aria} {...input} className="h-11 bg-card" />}
          {invalid && <FieldError id={`${id}-error`} errors={[error]} />}
        </Field>
      );
    }} />
  );
}

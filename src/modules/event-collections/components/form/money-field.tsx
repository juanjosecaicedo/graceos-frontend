"use client";

import { useId } from "react";
import { Controller, type Control, type FieldPath, type FieldValues } from "react-hook-form";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useTranslation } from "@/context/i18n-context";

interface Props<T extends FieldValues> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  control: Control<T, unknown, any>;
  name: FieldPath<T>;
  label: string;
  isOptional?: boolean;
  help?: string;
  className?: string;
}

/** Guarda solo dígitos y los muestra con separador de miles. */
export function MoneyField<T extends FieldValues>({ control, name, label, isOptional, help, className }: Props<T>) {
  const { t, locale } = useTranslation();
  const id = useId();
  const separate = (digits: string) => (digits ? Number(digits).toLocaleString(locale === "en" ? "en-US" : "es-CO", { useGrouping: "always" } as Intl.NumberFormatOptions) : "");

  return (
    <Controller control={control} name={name} render={({ field, fieldState: { invalid, error } }) => (
      <Field data-invalid={invalid} className={`gap-2 ${className ?? ""}`}>
        <FieldLabel htmlFor={id} className="gap-1 font-semibold">
          {label}{isOptional && <span className="font-normal text-muted-foreground">{t("eventCollections.form.optional")}</span>}
        </FieldLabel>
        <div className="relative">
          <span aria-hidden="true" className="absolute inset-y-0 left-3 flex items-center text-muted-foreground">$</span>
          <Input
            {...field}
            id={id}
            inputMode="numeric"
            autoComplete="off"
            aria-invalid={invalid}
            aria-describedby={invalid || help ? `${id}-note` : undefined}
            value={separate(field.value)}
            onChange={(event) => field.onChange(event.target.value.replace(/\D/g, "").replace(/^0+(?=\d)/, "").slice(0, 12))}
            className="h-11 bg-card pl-7 tabular-nums"
          />
        </div>
        {invalid ? <FieldError id={`${id}-note`} errors={[error]} /> : help && <FieldDescription id={`${id}-note`}>{help}</FieldDescription>}
      </Field>
    )} />
  );
}

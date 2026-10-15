"use client";

import type { FieldValues, Path, PathValue, UseFormReturn } from "react-hook-form";
import { Controller, useWatch } from "react-hook-form";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { useMemo } from "react";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "../ui/input-group";

interface PriceFieldProps<T extends FieldValues> {
  form: UseFormReturn<T>;
  name: Path<T>;
  label: string;
  placeholder?: string;
  description?: string;
  disabled?: boolean;
  locale?: string;
  currency?: string;
  symbol?: string;
  className?: string;
}

export default function PriceField<T extends FieldValues>({
  form,
  name,
  label,
  placeholder = "0.00",
  description,
  disabled = false,
  locale = "es-CO",
  currency = "COP",
  symbol = "$",
  className,
}: PriceFieldProps<T>) {
  const watchedValue = useWatch({ control: form.control, name });

  const formatCurrency = (value: number): string => {
    if (isNaN(value)) return "";

    return new Intl.NumberFormat(locale, {
      style: "decimal",
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(value);
  };

  const parseValue = (value: string): number => {
    const cleaned = value.replace(/[^\d.,]/g, "");
    const normalized = cleaned.replace(/\./g, "").replace(",", ".");
    const parsed = parseFloat(normalized);
    return isNaN(parsed) ? 0 : parsed;
  };

  const displayValue = useMemo(() => {
    if (watchedValue === undefined || watchedValue === null || watchedValue === "") return "";
    const numValue = typeof watchedValue === "string" ? parseFloat(watchedValue) : Number(watchedValue);
    return isNaN(numValue) ? "" : formatCurrency(numValue);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [watchedValue, locale]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value;

    if (inputValue === "") {
      form.setValue(name, 0 as PathValue<T, Path<T>>, {
        shouldValidate: true,
        shouldDirty: true,
      });
      return;
    }

    const numericValue = parseValue(inputValue);
    form.setValue(name, numericValue as PathValue<T, Path<T>>, {
      shouldValidate: true,
      shouldDirty: true,
    });
  };

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    e.target.select();
  };

  return (
    <Controller
      control={form.control}
      name={name}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid} className={className}>
          <FieldLabel htmlFor={field.name}>{label}</FieldLabel>
          <InputGroup>
            <InputGroupAddon>
              <InputGroupText>{symbol}</InputGroupText>
            </InputGroupAddon>
            <InputGroupInput
              {...field}
              id={field.name}
              aria-invalid={fieldState.invalid}
              type="text"
              inputMode="decimal"
              placeholder={placeholder}
              disabled={disabled}
              value={displayValue}
              onChange={handleChange}
              onFocus={handleFocus}
              className="pl-2"
            />
            {currency && (
              <InputGroupAddon align="inline-end">
                <InputGroupText>{currency}</InputGroupText>
              </InputGroupAddon>
            )}
          </InputGroup>
          {description && <FieldDescription>{description}</FieldDescription>}
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );
}

"use client";

import { useId } from "react";
import { Control, Controller, FieldValues, Path, UseFormReturn } from "react-hook-form";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTranslation } from "@/context/i18n-context";

export const CURRENCIES = [
  { code: "COP", name: "Peso colombiano", flag: "🇨🇴" },
  { code: "USD", name: "Dólar estadounidense", flag: "🇺🇸" },
  { code: "EUR", name: "Euro", flag: "🇪🇺" },
  { code: "MXN", name: "Peso mexicano", flag: "🇲🇽" },
  { code: "ARS", name: "Peso argentino", flag: "🇦🇷" },
  { code: "BRL", name: "Real brasileño", flag: "🇧🇷" },
  { code: "CLP", name: "Peso chileno", flag: "🇨🇱" },
  { code: "PEN", name: "Sol peruano", flag: "🇵🇪" },
  { code: "BOB", name: "Boliviano", flag: "🇧🇴" },
  { code: "PYG", name: "Guaraní paraguayo", flag: "🇵🇾" },
  { code: "UYU", name: "Peso uruguayo", flag: "🇺🇾" },
  { code: "VES", name: "Bolívar venezolano", flag: "🇻🇪" },
  { code: "GTQ", name: "Quetzal guatemalteco", flag: "🇬🇹" },
  { code: "HNL", name: "Lempira hondureño", flag: "🇭🇳" },
  { code: "NIO", name: "Córdoba nicaragüense", flag: "🇳🇮" },
  { code: "CRC", name: "Colón costarricense", flag: "🇨🇷" },
  { code: "DOP", name: "Peso dominicano", flag: "🇩🇴" },
  { code: "GBP", name: "Libra esterlina", flag: "🇬🇧" },
  { code: "CAD", name: "Dólar canadiense", flag: "🇨🇦" },
] as const;

export interface CurrencyFieldProps<T extends FieldValues = FieldValues> {
  form?: UseFormReturn<T>;
  control?: Control<T>;
  name: Path<T>;
  label?: string;
  description?: string;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

export function CurrencyField<T extends FieldValues = FieldValues>({
  form,
  control: propControl,
  name,
  label,
  description,
  placeholder,
  disabled = false,
  className,
}: CurrencyFieldProps<T>) {
  const generatedId = useId();
  const { t } = useTranslation();

  const control = propControl ?? form?.control;

  if (!control) {
    throw new Error("CurrencyField requiere pasar 'form' o 'control'");
  }

  const getTranslation = (key: string, fallback: string) => {
    const res = t(key);
    return !res || res === key ? fallback : res;
  };

  const resolvedLabel =
    label ?? getTranslation("events.form.currency_label", "Moneda");
  const resolvedPlaceholder =
    placeholder ??
    getTranslation("forms.currency_select.placeholder", "Seleccionar moneda");

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        const id = field.name || generatedId;
        return (
          <Field data-invalid={fieldState.invalid} className={className}>
            {resolvedLabel && <FieldLabel htmlFor={id}>{resolvedLabel}</FieldLabel>}
            <Select
              onValueChange={field.onChange}
              value={field.value || "COP"}
              disabled={disabled}
            >
              <SelectTrigger id={id} aria-invalid={fieldState.invalid} className="w-full">
                <SelectValue placeholder={resolvedPlaceholder} />
              </SelectTrigger>
              <SelectContent
                position="popper"
                className="data-open:zoom-in-0! origin-center duration-400"
              >
                <SelectGroup>
                  <SelectLabel>
                    {getTranslation(
                      "forms.currency_select.group_label",
                      "Monedas disponibles",
                    )}
                  </SelectLabel>
                  {CURRENCIES.map((currency) => (
                    <SelectItem key={currency.code} value={currency.code}>
                      <div className="flex items-center gap-2">
                        <span className="text-base">{currency.flag}</span>
                        <span className="font-semibold text-sm">
                          {currency.code}
                        </span>
                        <span className="text-muted-foreground text-xs">
                          — {currency.name}
                        </span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
            {description && <FieldDescription>{description}</FieldDescription>}
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        );
      }}
    />
  );
}

export const CurrencySelectField = CurrencyField;
export default CurrencyField;

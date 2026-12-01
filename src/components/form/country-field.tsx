"use client";

import * as React from "react";
import Image from "next/image";
import { useCallback, useId, useMemo, useState } from "react";
import {
  Control,
  Controller,
  FieldValues,
  Path,
  UseFormReturn,
} from "react-hook-form";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
  ComboboxValue,
} from "@/components/ui/combobox";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { useTranslation } from "@/context/i18n-context";
import {
  Country,
  countries as defaultCountries,
  findCountry,
  getCountriesSorted,
} from "./countries";

export type CountryValue = string | Country | null | undefined;

export interface CountrySelectProps {
  id?: string;
  value?: CountryValue;
  defaultValue?: CountryValue;
  onChange?: (value: string | Country | null) => void;
  onCountryChange?: (country: Country | null) => void;
  valueKey?: "code" | "label" | "object";
  countries?: Country[];
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  disabled?: boolean;
  ariaInvalid?: boolean;
  className?: string;
  contentClassName?: string;
  displayLanguage?: "auto" | "es" | "en";
}

/**
 * Selector de país independiente (Combobox desacoplado del Field).
 */
export function CountrySelect({
  id,
  value,
  defaultValue,
  onChange,
  onCountryChange,
  valueKey = "code",
  countries = defaultCountries,
  placeholder,
  searchPlaceholder,
  emptyText,
  disabled = false,
  ariaInvalid = false,
  className,
  contentClassName,
  displayLanguage = "auto",
}: CountrySelectProps) {
  const { locale, t } = useTranslation();

  // Resolución de textos traducidos con fallbacks
  const getTranslation = (key: string, fallback: string) => {
    const res = t(key);
    return !res || res === key ? fallback : res;
  };

  const resolvedPlaceholder =
    placeholder ??
    getTranslation("forms.country_select.placeholder", "Seleccionar país");
  const resolvedSearchPlaceholder =
    searchPlaceholder ??
    getTranslation(
      "forms.country_select.search_placeholder",
      getTranslation("phoneInput.searchPlaceholder", "Buscar país..."),
    );
  const resolvedEmptyText =
    emptyText ??
    getTranslation(
      "forms.country_select.empty",
      getTranslation(
        "phoneInput.noCountryFound",
        "No se encontró ningún país.",
      ),
    );

  // Obtener etiqueta según idioma activo
  const getDisplayLabel = useCallback(
    (country: Country | null | undefined): string => {
      if (!country) return "";
      const currentLocale =
        displayLanguage === "auto" ? locale || "es" : displayLanguage;

      if (currentLocale === "es" && country.nameEs) return country.nameEs;
      if (currentLocale === "en" && country.nameEn) return country.nameEn;
      return country.label || country.nameEs || country.nameEn || country.code;
    },
    [displayLanguage, locale],
  );

  // Lista de países ordenada según idioma
  const sortedItems = useMemo(() => {
    const currentLocale =
      displayLanguage === "auto" ? locale || "es" : displayLanguage;

    if (countries !== defaultCountries) {
      return [...countries].sort((a, b) => {
        const nameA =
          currentLocale === "es" ? a.nameEs || a.label : a.nameEn || a.label;
        const nameB =
          currentLocale === "es" ? b.nameEs || b.label : b.nameEn || b.label;
        return nameA.localeCompare(nameB, currentLocale);
      });
    }

    return getCountriesSorted(currentLocale);
  }, [countries, displayLanguage, locale]);

  // Manejo de estado interno si no es controlado
  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] =
    useState<CountryValue>(defaultValue);
  const activeRawValue = isControlled ? value : internalValue;

  // Encontrar el objeto Country seleccionado
  const selectedCountry = useMemo(() => {
    if (!activeRawValue) return null;
    if (typeof activeRawValue === "object" && "code" in activeRawValue) {
      return (
        sortedItems.find(
          (c) => c.code.toLowerCase() === activeRawValue.code.toLowerCase(),
        ) || (activeRawValue as Country)
      );
    }
    const found = findCountry(String(activeRawValue));
    if (found) {
      return (
        sortedItems.find(
          (c) => c.code.toLowerCase() === found.code.toLowerCase(),
        ) || found
      );
    }
    return null;
  }, [activeRawValue, sortedItems]);

  const handleSelect = (item: Country | null) => {
    onCountryChange?.(item);

    let nextValue: string | Country | null = null;
    if (item) {
      if (valueKey === "code") {
        nextValue = item.code;
      } else if (valueKey === "label") {
        nextValue = getDisplayLabel(item);
      } else {
        nextValue = item;
      }
    }

    if (!isControlled) {
      setInternalValue(nextValue);
    }
    onChange?.(nextValue);
  };

  // Función de filtrado con soporte multi-idioma y normalización de acentos
  const handleFilter = (item: Country, query: string) => {
    if (!query) return true;
    const q = query
      .toLowerCase()
      .trim()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");

    const labelNorm = (item.label || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
    const nameEsNorm = (item.nameEs || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
    const nameEnNorm = (item.nameEn || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
    const code = item.code.toLowerCase();

    return (
      labelNorm.includes(q) ||
      nameEsNorm.includes(q) ||
      nameEnNorm.includes(q) ||
      code === q ||
      code.startsWith(q)
    );
  };

  return (
    <Combobox<Country>
      items={sortedItems}
      value={selectedCountry}
      onValueChange={(item: Country | null) => handleSelect(item)}
      itemToStringValue={(item: Country) => getDisplayLabel(item)}
      isItemEqualToValue={(a: Country, b: Country) => {
        if (!a || !b) return false;
        return a.code.toLowerCase() === b.code.toLowerCase();
      }}
      filter={handleFilter}
    >
      <ComboboxTrigger
        render={
          <Button
            id={id}
            variant="outline"
            disabled={disabled}
            aria-invalid={ariaInvalid}
            className={cn(
              "w-full justify-between font-normal text-left h-9",
              !selectedCountry && "text-muted-foreground",
              className,
            )}
          />
        }
      >
        <ComboboxValue placeholder={resolvedPlaceholder}>
          {(item: Country | null) => {
            const activeCountry = item || selectedCountry;
            if (!activeCountry) {
              return (
                <span className="text-muted-foreground truncate">
                  {resolvedPlaceholder}
                </span>
              );
            }
            const label = getDisplayLabel(activeCountry);
            return (
              <span className="flex items-center gap-2 truncate">
                <Image
                  src={`https://flagcdn.com/${activeCountry.code.toLowerCase()}.svg`}
                  alt=""
                  width={16}
                  height={12}
                  className="rounded-xs shrink-0 object-cover"
                  unoptimized
                />
                <span className="truncate">{label}</span>
              </span>
            );
          }}
        </ComboboxValue>
      </ComboboxTrigger>

      <ComboboxContent
        className={cn(
          "max-w-(--anchor-width) min-w-(--anchor-width)",
          contentClassName,
        )}
      >
        <ComboboxInput
          showTrigger={false}
          placeholder={resolvedSearchPlaceholder}
        />
        <ComboboxEmpty>{resolvedEmptyText}</ComboboxEmpty>
        <ComboboxList>
          {(item: Country) => {
            const label = getDisplayLabel(item);
            return (
              <ComboboxItem key={item.code} value={item}>
                <Image
                  src={`https://flagcdn.com/${item.code.toLowerCase()}.svg`}
                  alt=""
                  width={16}
                  height={12}
                  className="rounded-xs shrink-0 object-cover"
                  unoptimized
                />
                <span className="truncate">{label}</span>
              </ComboboxItem>
            );
          }}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}

export interface CountryFieldProps<
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  T extends FieldValues = any,
  TName extends Path<T> = Path<T>
> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  form?: UseFormReturn<T, any, any>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  control?: Control<T, any, any>;
  name?: TName;
  label?: React.ReactNode;
  description?: React.ReactNode;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  disabled?: boolean;
  className?: string;
  triggerClassName?: string;
  contentClassName?: string;
  value?: CountryValue;
  defaultValue?: CountryValue;
  onChange?: (value: string | Country | null) => void;
  onCountryChange?: (country: Country | null) => void;
  valueKey?: "code" | "label" | "object";
  countries?: Country[];
  displayLanguage?: "auto" | "es" | "en";
}

/**
 * Componente CountryField reutilizable para formularios.
 * Compatible tanto con React Hook Form (mediante `control` o `form` + `name`)
 * como en modo independiente (con `value` y `onChange`).
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function CountryField<
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  T extends FieldValues = any,
  TName extends Path<T> = Path<T>
>({
  form,
  control: propControl,
  name,
  label,
  description,
  placeholder,
  searchPlaceholder,
  emptyText,
  disabled = false,
  className,
  triggerClassName,
  contentClassName,
  value,
  defaultValue,
  onChange,
  onCountryChange,
  valueKey = "code",
  countries,
  displayLanguage = "auto",
}: CountryFieldProps<T>) {
  const generatedId = useId();
  const control = propControl ?? form?.control;

  // Modo React Hook Form con Controller
  if (control && name) {
    return (
      <Controller
        control={control}
        name={name}
        defaultValue={defaultValue as never}
        render={({ field, fieldState }) => {
          const id = field.name || generatedId;
          return (
            <Field data-invalid={fieldState.invalid} className={className}>
              {label && <FieldLabel htmlFor={id}>{label}</FieldLabel>}
              <CountrySelect
                id={id}
                value={field.value}
                onChange={(val) => {
                  field.onChange(val);
                  onChange?.(val);
                }}
                onCountryChange={onCountryChange}
                valueKey={valueKey}
                countries={countries}
                placeholder={placeholder}
                searchPlaceholder={searchPlaceholder}
                emptyText={emptyText}
                disabled={disabled}
                ariaInvalid={fieldState.invalid}
                className={triggerClassName}
                contentClassName={contentClassName}
                displayLanguage={displayLanguage}
              />
              {description && (
                <FieldDescription>{description}</FieldDescription>
              )}
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          );
        }}
      />
    );
  }

  // Modo independiente (con o sin label/Field wrapper)
  return (
    <Field className={className}>
      {label && <FieldLabel htmlFor={generatedId}>{label}</FieldLabel>}
      <CountrySelect
        id={generatedId}
        value={value}
        defaultValue={defaultValue}
        onChange={onChange}
        onCountryChange={onCountryChange}
        valueKey={valueKey}
        countries={countries}
        placeholder={placeholder}
        searchPlaceholder={searchPlaceholder}
        emptyText={emptyText}
        disabled={disabled}
        className={triggerClassName}
        contentClassName={contentClassName}
        displayLanguage={displayLanguage}
      />
      {description && <FieldDescription>{description}</FieldDescription>}
    </Field>
  );
}

export const CountrySelectField = CountryField;
export default CountryField;
export { defaultCountries as countries };
export type { Country };

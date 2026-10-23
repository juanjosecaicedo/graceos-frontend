"use client";

import type { FieldValues, Path, UseFormReturn } from "react-hook-form";
import { Controller } from "react-hook-form";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { cn } from "cn";
import { CalendarIcon } from "lucide-react";
import { format, parseISO, isValid } from "date-fns";
import { Calendar } from "@/components/ui/calendar";
import { es } from "react-day-picker/locale";
import { useTranslation } from "@/context/i18n-context";

interface FieldProps<T extends FieldValues> {
  form: UseFormReturn<T>;
  name: Path<T>;
  label: string;
  placeholder?: string;
  description?: string;
  disabled?: boolean;
  className?: string;
  startMonth?: Date;
  endMonth?: Date;
  captionLayout?: React.ComponentProps<typeof Calendar>["captionLayout"];
}

export default function DateField<T extends FieldValues>({
  form,
  name,
  label,
  placeholder,
  description,
  disabled = false,
  className,
  startMonth,
  endMonth,
  captionLayout = "dropdown",
}: FieldProps<T>) {
  const { t } = useTranslation();
  const resolvedPlaceholder =
    placeholder ?? t("forms.date_field.placeholder") ?? "Seleccionar fecha";

  return (
    <Controller
      control={form.control}
      name={name}
      render={({ field, fieldState }) => {
        const rawValue = field.value as unknown;
        const dateValue = rawValue
          ? rawValue instanceof Date
            ? rawValue
            : typeof rawValue === "string"
              ? isValid(parseISO(rawValue))
                ? parseISO(rawValue)
                : isValid(new Date(rawValue))
                  ? new Date(rawValue)
                  : undefined
              : undefined
          : undefined;

        return (
          <Field
            data-invalid={fieldState.invalid}
            className={cn("flex flex-col", className)}
          >
            <FieldLabel htmlFor={field.name}>{label}</FieldLabel>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  id={field.name}
                  aria-invalid={fieldState.invalid}
                  disabled={disabled}
                  variant={"outline"}
                  className={cn(
                    "w-full pl-3 text-left font-normal justify-between",
                    !field.value && "text-muted-foreground",
                  )}
                >
                  {dateValue && isValid(dateValue) ? (
                    format(dateValue, "yyyy-MM-dd")
                  ) : (
                    <span>{resolvedPlaceholder}</span>
                  )}
                  <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={dateValue}
                  onSelect={(date) => {
                    if (!date) {
                      field.onChange(undefined);
                      return;
                    }
                    field.onChange(format(date, "yyyy-MM-dd"));
                  }}
                  captionLayout={captionLayout}
                  startMonth={startMonth}
                  endMonth={endMonth}
                  locale={es}
                />
              </PopoverContent>
            </Popover>
            {description && <FieldDescription>{description}</FieldDescription>}
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        );
      }}
    />
  );
}

"use client";

import * as React from "react";
import type { FieldValues, Path, PathValue, UseFormReturn } from "react-hook-form";
import { Controller } from "react-hook-form";
import {
  format,
  parseISO,
  isValid,
  formatDistanceToNow,
  isFuture,
  isPast,
} from "date-fns";
import { es, enUS } from "date-fns/locale";
import * as chrono from "chrono-node";
import { CalendarIcon, Clock, Hourglass, History } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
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
import { ScrollArea } from "@/components/ui/scroll-area";
import { useTranslation } from "@/context/i18n-context";

interface DateTimeFieldProps<T extends FieldValues> {
  form: UseFormReturn<T>;
  name: Path<T>;
  label?: string;
  placeholder?: string;
  description?: string;
  disabled?: boolean;
  minDate?: Date;
  maxDate?: Date;
  disabledDate?: (date: Date) => boolean;
  allowPastDates?: boolean;
  /** Custom output format for form value. Defaults to "yyyy-MM-dd HH:mm:ss" for API compatibility */
  outputFormat?: "string" | "date";
  /** Optional show relative time badge below field (defaults to true) */
  showRelativeTime?: boolean;
}

export default function DateTimeField<T extends FieldValues>({
  form,
  name,
  label,
  placeholder,
  description,
  disabled = false,
  minDate,
  maxDate,
  disabledDate,
  allowPastDates = true,
  outputFormat = "string",
  showRelativeTime = true,
}: DateTimeFieldProps<T>) {
  const { locale, t } = useTranslation();
  const dateFnsLocale = locale === "es" ? es : enUS;

  const getTranslation = (key: string, fallback: string) => {
    const res = t(key);
    return !res || res === key ? fallback : res;
  };

  const resolvedPlaceholder =
    placeholder ??
    getTranslation(
      "forms.date_time_field.placeholder",
      "Seleccione fecha y hora",
    );
  const hoursLabel = getTranslation("forms.date_time_field.hours", "Horas");
  const minutesLabel = getTranslation(
    "forms.date_time_field.minutes",
    "Minutos",
  );

  // Helper to normalize any input value (string, Date, or natural language via chrono-node) into a valid Date object
  const toDate = React.useCallback(
    (value: unknown): Date | undefined => {
      if (!value) return undefined;
      if (value instanceof Date) return isValid(value) ? value : undefined;
      if (typeof value === "string") {
        const parsedIso = parseISO(value);
        if (isValid(parsedIso)) return parsedIso;

        const parsedDate = new Date(value);
        if (isValid(parsedDate)) return parsedDate;

        // Use chrono-node for natural language strings
        try {
          const chronoParsed =
            locale === "es"
              ? chrono.es.parseDate(value)
              : chrono.parseDate(value);
          if (chronoParsed && isValid(chronoParsed)) return chronoParsed;
        } catch {
          // Fallback if chrono parsing fails
        }
      }
      return undefined;
    },
    [locale],
  );

  // Helper to commit new Date to form state
  const commitValue = React.useCallback(
    (newDate: Date) => {
      if (outputFormat === "date") {
        form.setValue(name, newDate as unknown as PathValue<T, Path<T>>, {
          shouldValidate: true,
          shouldDirty: true,
        });
      } else {
        const formatted = format(newDate, "yyyy-MM-dd HH:mm:ss");
        form.setValue(name, formatted as unknown as PathValue<T, Path<T>>, {
          shouldValidate: true,
          shouldDirty: true,
        });
      }
    },
    [form, name, outputFormat],
  );

  const isDateDisabled = React.useCallback(
    (date: Date) => {
      const targetDay = new Date(date);
      targetDay.setHours(0, 0, 0, 0);

      if (!allowPastDates) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (targetDay < today) return true;
      }
      if (minDate) {
        const minDay = new Date(minDate);
        minDay.setHours(0, 0, 0, 0);
        if (targetDay < minDay) return true;
      }
      if (maxDate) {
        const maxDay = new Date(maxDate);
        maxDay.setHours(0, 0, 0, 0);
        if (targetDay > maxDay) return true;
      }
      if (disabledDate && disabledDate(date)) return true;
      return false;
    },
    [allowPastDates, minDate, maxDate, disabledDate],
  );

  const [calendarMonth, setCalendarMonth] = React.useState<Date | undefined>(undefined);

  return (
    <Controller
      control={form.control}
      name={name}
      render={({ field, fieldState }) => {
        const currentDate = toDate(field.value);

        const handleDateSelect = (selectedDate: Date | undefined) => {
          if (!selectedDate) return;
          const updated = currentDate ? new Date(currentDate) : new Date(selectedDate);
          updated.setFullYear(
            selectedDate.getFullYear(),
            selectedDate.getMonth(),
            selectedDate.getDate(),
          );
          setCalendarMonth(selectedDate);
          commitValue(updated);
        };

        const handleTimeChange = (type: "hour" | "minute", val: string) => {
          const baseDate = currentDate ? new Date(currentDate) : new Date();
          const updated = new Date(baseDate);

          if (type === "hour") {
            updated.setHours(parseInt(val, 10));
          } else if (type === "minute") {
            updated.setMinutes(parseInt(val, 10));
          }

          commitValue(updated);
        };

        return (
          <Field data-invalid={fieldState.invalid} className="flex flex-col">
            {label && <FieldLabel htmlFor={name}>{label}</FieldLabel>}
            <Popover
              onOpenChange={(open) => {
                if (open && currentDate) {
                  setCalendarMonth(currentDate);
                }
              }}
            >
              <PopoverTrigger asChild>
                <Button
                  id={name}
                  aria-invalid={fieldState.invalid}
                  variant="outline"
                  disabled={disabled}
                  className={cn(
                    "w-full pl-3 text-left font-normal h-10",
                    !currentDate && "text-muted-foreground",
                  )}
                >
                  {currentDate ? (
                    format(currentDate, "yyyy-MM-dd HH:mm", {
                      locale: dateFnsLocale,
                    })
                  ) : (
                    <span>{resolvedPlaceholder}</span>
                  )}
                  <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent
                className="w-auto p-0 max-w-[calc(100vw-2rem)] max-h-[85vh] overflow-y-auto"
                align="start"
              >
                <div className="flex flex-col sm:flex-row">
                  <Calendar
                    mode="single"
                    selected={currentDate}
                    month={calendarMonth ?? currentDate}
                    onMonthChange={setCalendarMonth}
                    defaultMonth={currentDate}
                    onSelect={handleDateSelect}
                    disabled={isDateDisabled}
                    locale={dateFnsLocale}
                  />
                  <div className="grid grid-cols-2 divide-x border-t sm:border-t-0 sm:border-l sm:flex sm:flex-row sm:divide-y-0 sm:divide-x sm:h-[300px]">
                    {/* Hours Column (24h) */}
                    <div className="flex flex-col min-w-0 flex-1 sm:flex-initial sm:w-16">
                      <div className="flex items-center justify-center p-2 text-xs font-semibold text-muted-foreground border-b gap-1">
                        <Clock className="w-3 h-3" />
                        <span>{hoursLabel}</span>
                      </div>
                      <ScrollArea className="h-44 sm:h-[260px] w-full">
                        <div className="flex flex-col p-1 gap-1">
                          {Array.from({ length: 24 }, (_, i) => i).map(
                            (hour) => {
                              const isSelected =
                                currentDate && currentDate.getHours() === hour;
                              return (
                                <Button
                                  key={hour}
                                  size="sm"
                                  variant={isSelected ? "default" : "ghost"}
                                  className="w-full shrink-0 h-8 text-xs font-normal"
                                  type="button"
                                  ref={(el) => {
                                    if (el && isSelected) {
                                      const viewport = el.closest(
                                        "[data-radix-scroll-area-viewport]",
                                      );
                                      if (viewport) {
                                        viewport.scrollTop =
                                          el.offsetTop -
                                          viewport.clientHeight / 2 +
                                          el.clientHeight / 2;
                                      }
                                    }
                                  }}
                                  onClick={() =>
                                    handleTimeChange("hour", hour.toString())
                                  }
                                >
                                  {hour.toString().padStart(2, "0")}
                                </Button>
                              );
                            },
                          )}
                        </div>
                      </ScrollArea>
                    </div>

                    {/* Minutes Column (00 to 59) */}
                    <div className="flex flex-col min-w-0 flex-1 sm:flex-initial sm:w-16">
                      <div className="flex items-center justify-center p-2 text-xs font-semibold text-muted-foreground border-b gap-1">
                        <Clock className="w-3 h-3" />
                        <span>{minutesLabel}</span>
                      </div>
                      <ScrollArea className="h-44 sm:h-[260px] w-full">
                        <div className="flex flex-col p-1 gap-1">
                          {Array.from({ length: 60 }, (_, i) => i).map(
                            (minute) => {
                              const isSelected =
                                currentDate &&
                                currentDate.getMinutes() === minute;
                              return (
                                <Button
                                  key={minute}
                                  size="sm"
                                  variant={isSelected ? "default" : "ghost"}
                                  className="w-full shrink-0 h-8 text-xs font-normal"
                                  type="button"
                                  ref={(el) => {
                                    if (el && isSelected) {
                                      const viewport = el.closest(
                                        "[data-radix-scroll-area-viewport]",
                                      );
                                      if (viewport) {
                                        viewport.scrollTop =
                                          el.offsetTop -
                                          viewport.clientHeight / 2 +
                                          el.clientHeight / 2;
                                      }
                                    }
                                  }}
                                  onClick={() =>
                                    handleTimeChange(
                                      "minute",
                                      minute.toString(),
                                    )
                                  }
                                >
                                  {minute.toString().padStart(2, "0")}
                                </Button>
                              );
                            },
                          )}
                        </div>
                      </ScrollArea>
                    </div>
                  </div>
                </div>
              </PopoverContent>
            </Popover>
            {description && <FieldDescription>{description}</FieldDescription>}

            {/* Informacion de tiempo relativo (Futuro / Pasado) usando chrono-node y date-fns */}
            {showRelativeTime && currentDate && (
              <div className="flex items-center gap-1.5 text-xs font-medium mt-1">
                {isFuture(currentDate) ? (
                  <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/25">
                    <Hourglass className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                    <span>
                      {formatDistanceToNow(currentDate, {
                        addSuffix: true,
                        locale: dateFnsLocale,
                      })}
                    </span>
                  </span>
                ) : isPast(currentDate) ? (
                  <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-md border border-amber-500/25">
                    <History className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                    <span>
                      {formatDistanceToNow(currentDate, {
                        addSuffix: true,
                        locale: dateFnsLocale,
                      })}
                    </span>
                  </span>
                ) : null}
              </div>
            )}

            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        );
      }}
    />
  );
}

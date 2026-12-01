"use client"

import * as React from "react"
import { format } from "date-fns"
import { es, enUS } from "date-fns/locale"
import { CalendarIcon } from "lucide-react"
import type { DateRange } from "react-day-picker"

import { cn } from "cn"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Label } from "@/components/ui/label"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { useTranslation } from "@/context/i18n-context"

export interface DatePickerWithRangeProps {
  className?: string
  date?: DateRange | undefined
  setDate?: (date: DateRange | undefined) => void
  label?: string
  id?: string
  placeholder?: string
  disabled?: boolean
  error?: string | boolean
  numberOfMonths?: number
  align?: "start" | "center" | "end"
}

export function DatePickerWithRange({
  className,
  date: externalDate,
  setDate: externalSetDate,
  label,
  id = "date-picker-range",
  placeholder,
  disabled = false,
  error,
  numberOfMonths = 2,
  align = "start",
}: DatePickerWithRangeProps) {
  const [internalDate, setInternalDate] = React.useState<DateRange | undefined>(undefined)
  const isControlled = externalDate !== undefined || externalSetDate !== undefined
  const date = isControlled ? externalDate : internalDate
  const setDate = isControlled ? (externalSetDate ?? (() => {})) : setInternalDate

  const { t, locale } = useTranslation()
  const dateLocale = locale === "es" ? es : enUS

  const content = (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          disabled={disabled}
          className={cn(
            "w-full h-9 justify-start text-left font-normal bg-background px-2.5",
            !date?.from && "text-muted-foreground",
            error && "border-destructive focus-visible:ring-destructive/20"
          )}
        >
          <CalendarIcon className="mr-2 h-4 w-4 shrink-0" data-icon="inline-start" />
          {date?.from ? (
            date.to ? (
              <>
                {format(date.from, "LLL dd, y", { locale: dateLocale })} -{" "}
                {format(date.to, "LLL dd, y", { locale: dateLocale })}
              </>
            ) : (
              format(date.from, "LLL dd, y", { locale: dateLocale })
            )
          ) : (
            <span className="text-wrap">{placeholder || t("common.select_date_range")}</span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align={align}>
        <Calendar
          mode="range"
          defaultMonth={date?.from}
          selected={date}
          onSelect={setDate}
          numberOfMonths={numberOfMonths}
          locale={dateLocale}
        />
      </PopoverContent>
    </Popover>
  )

  if (label) {
    return (
      <div className={cn("space-y-2", className)}>
        <Label htmlFor={id} className="text-xs font-semibold">
          {label}
        </Label>
        {content}
        {typeof error === "string" && error && (
          <p className="text-xs text-destructive">{error}</p>
        )}
      </div>
    )
  }

  return (
    <div className={cn("w-full", className)}>
      {content}
      {typeof error === "string" && error && (
        <p className="text-xs text-destructive mt-1.5">{error}</p>
      )}
    </div>
  )
}


"use client"

import type { DateRange } from "react-day-picker"
import { CalendarIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { useTranslation } from "@/context/i18n-context"
import { useDateLocale } from "../../hooks/useClientNow"

interface Props {
  label: string
  range?: DateRange
  onChange: (range?: DateRange) => void
}

export function DateRangeButton({ label, range, onChange }: Props) {
  const { t } = useTranslation()
  const locale = useDateLocale()

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" className="h-10 gap-2 rounded-[10px] text-[13px] sm:h-9" aria-label={t("dashboard.period.custom")}>
          <CalendarIcon className="size-4 text-muted-foreground" />
          {label}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="end">
        <Calendar mode="range" selected={range} defaultMonth={range?.from} onSelect={onChange} locale={locale} />
        {range && (
          <div className="border-t p-2">
            <Button variant="ghost" size="sm" className="w-full" onClick={() => onChange(undefined)}>
              {t("dashboard.period.clear")}
            </Button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  )
}

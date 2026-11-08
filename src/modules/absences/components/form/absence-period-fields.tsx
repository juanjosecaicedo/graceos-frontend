"use client"

import { useMemo } from "react"
import { Controller, UseFormReturn, useWatch } from "react-hook-form"
import { format } from "date-fns"
import type { DateRange } from "react-day-picker"
import { DatePickerWithRange } from "@/components/ui/date-range-picker"
import { Field, FieldContent, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { useTranslation } from "@/context/i18n-context"
import type { AbsenceFormData } from "../../validations"

const parseLocal = (s: string) => {
  const [y, m, d] = s.split("-").map(Number)
  return new Date(y, m - 1, d)
}

export function AbsencePeriodFields({ form }: { form: UseFormReturn<AbsenceFormData> }) {
  const { t } = useTranslation()
  const [startDate, endDate] = useWatch({ control: form.control, name: ["start_date", "end_date"] })
  const { errors } = form.formState
  const opts = { shouldValidate: true, shouldDirty: true }

  const range: DateRange | undefined = useMemo(
    () => (startDate ? { from: parseLocal(startDate), to: endDate ? parseLocal(endDate) : undefined } : undefined),
    [startDate, endDate],
  )

  const onRange = (r: DateRange | undefined) => {
    form.setValue("start_date", r?.from ? format(r.from, "yyyy-MM-dd") : "", opts)
    form.setValue("end_date", r?.to ? format(r.to, "yyyy-MM-dd") : "", opts)
    const days = r?.from && r.to ? Math.round((r.to.getTime() - r.from.getTime()) / 86400000) + 1 : 1
    form.setValue("days_count", Math.max(1, days), opts)
  }

  const dateError = errors.start_date || errors.end_date

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field data-invalid={!!dateError}>
          <FieldLabel htmlFor="absence-date-range">{t("absences.date_range")} *</FieldLabel>
          <DatePickerWithRange id="absence-date-range" date={range} setDate={onRange} placeholder={t("absences.select_date_range")} error={!!dateError} />
          {dateError && <FieldError errors={[errors.start_date, errors.end_date].filter(Boolean)} />}
        </Field>

        <Controller
          name="days_count"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("absences.days_count")} *</FieldLabel>
              <Input id={field.name} type="number" step="0.5" min="0.5" aria-invalid={fieldState.invalid} value={field.value ?? ""} onChange={(e) => field.onChange(Number(e.target.value))} />
              <FieldDescription className="text-xs">{t("absences.form.half_day_hint")}</FieldDescription>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </div>

      <Controller
        name="is_paid"
        control={form.control}
        render={({ field, fieldState }) => (
          <div className="p-3 border rounded-lg bg-muted/20">
            <Field orientation="horizontal" data-invalid={fieldState.invalid} className="justify-between items-center">
              <FieldContent>
                <FieldLabel htmlFor={field.name} className="text-xs font-semibold">{t("absences.is_paid")}</FieldLabel>
                <FieldDescription className="text-xs text-muted-foreground">{t("absences.is_paid_description")}</FieldDescription>
              </FieldContent>
              <Switch id={field.name} checked={!!field.value} onCheckedChange={field.onChange} aria-invalid={fieldState.invalid} />
            </Field>
          </div>
        )}
      />
    </>
  )
}


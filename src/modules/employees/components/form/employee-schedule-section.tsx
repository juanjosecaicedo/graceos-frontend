"use client"

import { UseFormReturn } from "react-hook-form"
import { Calendar } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { useTranslation } from "@/context/i18n-context"
import type { EmployeeFormValues } from "@/modules/employees/validations"

export function EmployeeScheduleSection({ form }: { form: UseFormReturn<EmployeeFormValues> }) {
  const { t } = useTranslation()
  const { errors } = form.formState

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Calendar className="h-4 w-4" />
          {t("employees.form.schedule_section")}
        </CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field data-invalid={!!errors.hire_date}>
          <FieldLabel htmlFor="hire_date">
            {t("employees.form.hire_date")} <span className="text-destructive">*</span>
          </FieldLabel>
          <Input id="hire_date" type="date" {...form.register("hire_date")} />
          {errors.hire_date && <FieldError errors={[errors.hire_date]} />}
        </Field>

        <Field data-invalid={!!errors.work_schedule}>
          <FieldLabel htmlFor="work_schedule">{t("employees.form.work_schedule")}</FieldLabel>
          <Input
            id="work_schedule"
            {...form.register("work_schedule")}
            placeholder={t("employees.form.work_schedule_placeholder")}
          />
          {errors.work_schedule && <FieldError errors={[errors.work_schedule]} />}
        </Field>

        <Field className="sm:col-span-2" data-invalid={!!errors.notes}>
          <FieldLabel htmlFor="notes">{t("employees.form.notes")}</FieldLabel>
          <Textarea
            id="notes"
            rows={3}
            {...form.register("notes")}
            placeholder={t("employees.form.notes_placeholder")}
          />
          {errors.notes && <FieldError errors={[errors.notes]} />}
        </Field>
      </CardContent>
    </Card>
  )
}


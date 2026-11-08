"use client"

import { Controller, UseFormReturn } from "react-hook-form"
import { Briefcase, Sparkles } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { InputGroup, InputGroupButton, InputGroupInput } from "@/components/ui/input-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useTranslation } from "@/context/i18n-context"
import { EMPLOYEE_STATUS_LABELS } from "@/modules/employees/types"
import type { EmployeeFormValues } from "@/modules/employees/validations"

export function EmployeePositionSection({ form }: { form: UseFormReturn<EmployeeFormValues> }) {
  const { t } = useTranslation()
  const { errors } = form.formState

  const generateCode = () => {
    const random = Math.random().toString(36).substring(2, 7).toUpperCase()
    form.setValue("employee_code", `EMP-${random}`, { shouldDirty: true })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Briefcase className="h-4 w-4" />
          {t("employees.form.position_section")}
        </CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field data-invalid={!!errors.position}>
          <FieldLabel htmlFor="position">{t("employees.form.position")} <span className="text-destructive">*</span></FieldLabel>
          <Input id="position" {...form.register("position")} placeholder={t("employees.form.position_placeholder")} />
          {errors.position && <FieldError errors={[errors.position]} />}
        </Field>

        <Field data-invalid={!!errors.department}>
          <FieldLabel htmlFor="department">{t("employees.form.department")}</FieldLabel>
          <Input id="department" {...form.register("department")} placeholder={t("employees.form.department_placeholder")} />
          {errors.department && <FieldError errors={[errors.department]} />}
        </Field>

        <Field data-invalid={!!errors.employee_code}>
          <FieldLabel htmlFor="employee_code">{t("employees.form.employee_code")}</FieldLabel>
          <InputGroup>
            <InputGroupInput id="employee_code" {...form.register("employee_code")} placeholder="EMP-12345" className="font-mono" />
            <InputGroupButton type="button" variant="outline" onClick={generateCode} title={t("employees.form.generate_code")}>
              <Sparkles className="size-4" />
            </InputGroupButton>
          </InputGroup>
          {errors.employee_code && <FieldError errors={[errors.employee_code]} />}
        </Field>

        <Field data-invalid={!!errors.status}>
          <FieldLabel htmlFor="status">{t("employees.form.status")} <span className="text-destructive">*</span></FieldLabel>
          <Controller
            name="status"
            control={form.control}
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id="status"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(EMPLOYEE_STATUS_LABELS).map(([value, labelKey]) => (
                    <SelectItem key={value} value={value}>{t(labelKey)}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          {errors.status && <FieldError errors={[errors.status]} />}
        </Field>
      </CardContent>
    </Card>
  )
}


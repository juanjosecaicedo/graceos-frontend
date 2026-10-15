'use client'

import { useFormContext, Controller } from "react-hook-form"
import { Field, FieldLabel, FieldError } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { MemberFormValues } from "../../validations/memberFormValidation"
import { useTranslation } from "@/context/i18n-context"

export default function EmploymentInfoForm() {
  const form = useFormContext<MemberFormValues>()
  const errors = form.formState.errors.employment
  const { t } = useTranslation()

  return (
    <div className="space-y-4">
      <Controller
        name="employment.isEmployee"
        control={form.control}
        render={({ field }) => (
          <div className="flex items-center space-x-2">
            <Checkbox
              id="isEmployee"
              checked={field.value}
              onCheckedChange={field.onChange}
            />
            <FieldLabel htmlFor="isEmployee" className="font-normal cursor-pointer">
              {t("members.form_fields.employment.is_employee")}
            </FieldLabel>
          </div>
        )}
      />

      {form.watch("employment.isEmployee") && (
        <>
          <div className="grid grid-cols-2 gap-4">
            <Field data-invalid={!!errors?.employeeId}>
              <FieldLabel htmlFor="employeeId">{t("members.form_fields.employment.employee_id")}</FieldLabel>
              <Input
                id="employeeId"
                {...form.register("employment.employeeId")}
                placeholder={t("members.form_fields.employment.employee_id_placeholder")}
                aria-invalid={!!errors?.employeeId}
              />
              {errors?.employeeId && <FieldError errors={[errors.employeeId]} />}
            </Field>
            <Field data-invalid={!!errors?.hireDate}>
              <FieldLabel htmlFor="hireDate">{t("members.form_fields.employment.hire_date")}</FieldLabel>
              <Input
                id="hireDate"
                type="date"
                {...form.register("employment.hireDate")}
                aria-invalid={!!errors?.hireDate}
              />
              {errors?.hireDate && <FieldError errors={[errors.hireDate]} />}
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Field data-invalid={!!errors?.position}>
              <FieldLabel htmlFor="position">{t("members.form_fields.employment.position")}</FieldLabel>
              <Input
                id="position"
                {...form.register("employment.position")}
                placeholder={t("members.form_fields.employment.position_placeholder")}
                aria-invalid={!!errors?.position}
              />
              {errors?.position && <FieldError errors={[errors.position]} />}
            </Field>
            <Field data-invalid={!!errors?.department}>
              <FieldLabel htmlFor="department">{t("members.form_fields.employment.department")}</FieldLabel>
              <Input
                id="department"
                {...form.register("employment.department")}
                placeholder={t("members.form_fields.employment.department_placeholder")}
                aria-invalid={!!errors?.department}
              />
              {errors?.department && <FieldError errors={[errors.department]} />}
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Field data-invalid={!!errors?.salary}>
              <FieldLabel htmlFor="salary">{t("members.form_fields.employment.salary")}</FieldLabel>
              <Input
                id="salary"
                type="number"
                step="0.01"
                {...form.register("employment.salary")}
                placeholder={t("members.form_fields.employment.salary_placeholder")}
                aria-invalid={!!errors?.salary}
              />
              {errors?.salary && <FieldError errors={[errors.salary]} />}
            </Field>
            <Controller
              name="employment.employmentStatus"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="employmentStatus">{t("members.form_fields.employment.employment_status")}</FieldLabel>
                  <Select
                    value={field.value}
                    onValueChange={field.onChange}
                  >
                    <SelectTrigger id="employmentStatus" aria-invalid={fieldState.invalid}>
                      <SelectValue placeholder={t("members.form_fields.employment.select_status")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">{t("members.status.active")}</SelectItem>
                      <SelectItem value="inactive">{t("members.status.inactive")}</SelectItem>
                      <SelectItem value="terminated">{t("members.status.terminated")}</SelectItem>
                      <SelectItem value="on_leave">{t("members.status.on_leave")}</SelectItem>
                    </SelectContent>
                  </Select>
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
          </div>
        </>
      )}

      {!form.watch("employment.isEmployee") && (
        <div className="text-center py-8 text-muted-foreground">
          <p>{t("members.form_fields.employment.not_employee")}</p>
          <p className="text-sm mt-2">{t("members.form_fields.employment.not_employee_desc")}</p>
        </div>
      )}
    </div>
  )
}

'use client'

import { useFormContext } from "react-hook-form"
import { Label } from "@/components/ui/label"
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
      <div className="flex items-center space-x-2">
        <Checkbox
          id="isEmployee"
          checked={form.watch("employment.isEmployee")}
          onCheckedChange={(checked) => form.setValue("employment.isEmployee", checked as boolean)}
        />
        <Label htmlFor="isEmployee">{t("members.form_fields.employment.is_employee")}</Label>
      </div>

      {form.watch("employment.isEmployee") && (
        <>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="employeeId">{t("members.form_fields.employment.employee_id")}</Label>
              <Input id="employeeId" {...form.register("employment.employeeId")} placeholder={t("members.form_fields.employment.employee_id_placeholder")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="hireDate">{t("members.form_fields.employment.hire_date")}</Label>
              <Input id="hireDate" type="date" {...form.register("employment.hireDate")} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="position">{t("members.form_fields.employment.position")}</Label>
              <Input
                id="position"
                {...form.register("employment.position")}
                placeholder={t("members.form_fields.employment.position_placeholder")}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="department">{t("members.form_fields.employment.department")}</Label>
              <Input
                id="department"
                {...form.register("employment.department")}
                placeholder={t("members.form_fields.employment.department_placeholder")}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="salary">{t("members.form_fields.employment.salary")}</Label>
              <Input
                id="salary"
                type="number"
                step="0.01"
                {...form.register("employment.salary")}
                placeholder={t("members.form_fields.employment.salary_placeholder")}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="employmentStatus">{t("members.form_fields.employment.employment_status")}</Label>
              <Select
                value={form.watch("employment.employmentStatus")}
                onValueChange={(value) => form.setValue("employment.employmentStatus", value as any)}
              >
                <SelectTrigger>
                  <SelectValue placeholder={t("members.form_fields.employment.select_status")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="activo">{t("members.employment_status.activo")}</SelectItem>
                  <SelectItem value="inactivo">{t("members.employment_status.inactivo")}</SelectItem>
                  <SelectItem value="terminado">{t("members.employment_status.terminado")}</SelectItem>
                  <SelectItem value="en_licencia">{t("members.employment_status.en_licencia")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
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

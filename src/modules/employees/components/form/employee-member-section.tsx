"use client"

import { Controller, UseFormReturn } from "react-hook-form"
import { User } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import ChurchComboboxField from "@/components/church-field"
import MemberComboboxField from "@/components/member-field"
import { useTranslation } from "@/context/i18n-context"
import type { EmployeeFormValues } from "@/modules/employees/validations"

interface Props {
  form: UseFormReturn<EmployeeFormValues>
  isEdit: boolean
}

export function EmployeeMemberSection({ form, isEdit }: Props) {
  const { t } = useTranslation()
  const { errors } = form.formState

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <User className="h-4 w-4" />
          {t("employees.form.member_section")}
        </CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field data-invalid={!!errors.member_id}>
          <FieldLabel htmlFor="member_id">
            {t("employees.form.member")} <span className="text-destructive">*</span>
          </FieldLabel>
          <Controller
            name="member_id"
            control={form.control}
            render={({ field }) => (
              <MemberComboboxField
                type="openField"
                value={field.value || null}
                placeholder={t("employees.form.select_member")}
                disabled={isEdit}
                onChange={(v) => field.onChange(v ?? 0)}
              />
            )}
          />
          {errors.member_id && <FieldError errors={[errors.member_id]} />}
        </Field>

        <Field data-invalid={!!errors.church_id}>
          <FieldLabel htmlFor="church_id">
            {t("employees.form.church")} <span className="text-destructive">*</span>
          </FieldLabel>
          <Controller
            name="church_id"
            control={form.control}
            render={({ field }) => (
              <ChurchComboboxField
                type="openField"
                value={field.value || null}
                placeholder={t("employees.form.select_church")}
                className="w-full"
                onChange={(v) => field.onChange(v ?? 0)}
              />
            )}
          />
          {errors.church_id && <FieldError errors={[errors.church_id]} />}
        </Field>
      </CardContent>
    </Card>
  )
}

